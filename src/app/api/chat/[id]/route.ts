import { Role } from "@/generated/prisma/enums";
import { withRoles } from "@/lib/auth/with-roles";
import {
  chatMessagesQuerySchema,
  sendChatMessageSchema,
} from "@/lib/validators/chat.validator";
import { ChatRepository } from "@/repositories/chat.repository";
import { NotificationRepository } from "@/repositories/notification.repository";
import { NextRequest, NextResponse } from "next/server";
import { z, ZodError } from "zod";

function canAccessChat(
  role: Role,
  actorUserId: string,
  studentId: string,
  universityUserId: string,
): boolean {
  if (role === Role.Admin) return true;
  if (role === Role.Student && actorUserId === studentId) return true;
  if (role === Role.University && actorUserId === universityUserId) return true;
  return false;
}

function toSseEvent(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

export const GET = withRoles(
  [Role.Student, Role.University, Role.Admin],
  async (request: NextRequest, context, auth) => {
    try {
      const { id } = await context.params;

      if (!z.uuid().safeParse(id).success) {
        return NextResponse.json(
          { message: "Invalid chat id" },
          { status: 400 },
        );
      }

      const chat = await ChatRepository.getChatByIdWithParticipants(id);
      if (!chat) {
        return NextResponse.json(
          { message: "Chat not found" },
          { status: 404 },
        );
      }

      if (
        !canAccessChat(
          auth.role,
          auth.userId,
          chat.studentId,
          chat.university.userId,
        )
      ) {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
      }

      const stream = request.nextUrl.searchParams.get("stream");
      const parsedQuery = chatMessagesQuerySchema.parse({
        take: request.nextUrl.searchParams.get("take") ?? undefined,
        after: request.nextUrl.searchParams.get("after") ?? undefined,
      });

      if (stream !== "1") {
        const messages = await ChatRepository.getMessages(id, parsedQuery);
        return NextResponse.json({ chat, messages }, { status: 200 });
      }

      const encoder = new TextEncoder();
      let lastSeen = parsedQuery.after;

      const sse = new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(
            encoder.encode(
              toSseEvent("ready", {
                chatId: id,
                reconnect: true,
              }),
            ),
          );

          const interval = setInterval(async () => {
            try {
              const nextMessages = await ChatRepository.getMessages(id, {
                take: 100,
                after: lastSeen,
              });

              if (nextMessages.length > 0) {
                lastSeen =
                  nextMessages[nextMessages.length - 1].createdAt.toISOString();
                controller.enqueue(
                  encoder.encode(toSseEvent("messages", nextMessages)),
                );
              } else {
                controller.enqueue(encoder.encode(": keepalive\n\n"));
              }
            } catch {
              controller.close();
              clearInterval(interval);
            }
          }, 1500);

          request.signal.addEventListener("abort", () => {
            clearInterval(interval);
            controller.close();
          });
        },
      });

      return new NextResponse(sse, {
        headers: {
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-cache, no-transform",
          Connection: "keep-alive",
        },
      });
    } catch (error) {
      if (error instanceof ZodError) {
        return NextResponse.json({ message: error.message }, { status: 400 });
      }

      console.error(error);
      return NextResponse.json(
        { message: "Failed to fetch chat/messages" },
        { status: 500 },
      );
    }
  },
);

export const POST = withRoles(
  [Role.Student, Role.University, Role.Admin],
  async (request: NextRequest, context, auth) => {
    try {
      const { id } = await context.params;

      if (!z.uuid().safeParse(id).success) {
        return NextResponse.json(
          { message: "Invalid chat id" },
          { status: 400 },
        );
      }

      const chat = await ChatRepository.getChatByIdWithParticipants(id);
      if (!chat) {
        return NextResponse.json(
          { message: "Chat not found" },
          { status: 404 },
        );
      }

      if (
        !canAccessChat(
          auth.role,
          auth.userId,
          chat.studentId,
          chat.university.userId,
        )
      ) {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
      }

      const body = await request.json();
      const parsed = sendChatMessageSchema.parse(body);

      const encryptedPayload = JSON.stringify(parsed.encryptedMessage);
      const message = await ChatRepository.createMessage(
        chat.id,
        auth.userId,
        encryptedPayload,
      );

      // Create notification for recipient
      try {
        const recipientId =
          auth.role === Role.Student ? chat.university.userId : chat.studentId;
        await NotificationRepository.create({
          userId: recipientId,
          type: "chat_message",
          title: "New Chat Message",
          message: "You have a new message",
          actionUrl: `/api/chat/${id}`,
        });
      } catch (notifError) {
        console.error("Failed to create notification:", notifError);
        // Don't fail the request if notification creation fails
      }

      return NextResponse.json(message, { status: 201 });
    } catch (error) {
      if (error instanceof ZodError) {
        return NextResponse.json({ message: error.message }, { status: 400 });
      }

      console.error(error);
      return NextResponse.json(
        { message: "Failed to send message" },
        { status: 500 },
      );
    }
  },
);

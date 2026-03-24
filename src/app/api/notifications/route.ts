import { Role } from "@/generated/prisma/enums";
import { withRoles } from "@/lib/auth/with-roles";
import { listNotificationsQuerySchema } from "@/lib/validators/notification.validator";
import { NotificationRepository } from "@/repositories/notification.repository";
import { NextRequest, NextResponse } from "next/server";

function toSseEvent(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

export const GET = withRoles(
  [Role.Student, Role.University, Role.Admin],
  async (request: NextRequest, _context, auth) => {
    try {
      const stream = request.nextUrl.searchParams.get("stream");
      const parsedQuery = listNotificationsQuerySchema.parse({
        unreadOnly: request.nextUrl.searchParams.get("unreadOnly") ?? "false",
        take: request.nextUrl.searchParams.get("take") ?? undefined,
        after: request.nextUrl.searchParams.get("after") ?? undefined,
      });

      if (stream !== "1") {
        const notifications = await NotificationRepository.getByUserId(
          auth.userId,
          {
            unreadOnly: parsedQuery.unreadOnly,
            take: parsedQuery.take,
            after: parsedQuery.after,
          },
        );

        const unreadCount = await NotificationRepository.getUnreadCount(
          auth.userId,
        );

        return NextResponse.json(
          { notifications, unreadCount },
          { status: 200 },
        );
      }

      const encoder = new TextEncoder();
      let lastSeen = parsedQuery.after;

      const sse = new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(
            encoder.encode(
              toSseEvent("ready", {
                userId: auth.userId,
                reconnect: true,
              }),
            ),
          );

          const interval = setInterval(async () => {
            try {
              const nextNotifications =
                await NotificationRepository.getByUserId(auth.userId, {
                  take: 100,
                  after: lastSeen,
                });

              if (nextNotifications.length > 0) {
                lastSeen =
                  nextNotifications[
                    nextNotifications.length - 1
                  ].createdAt.toISOString();
                controller.enqueue(
                  encoder.encode(
                    toSseEvent("notifications", nextNotifications),
                  ),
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
      console.error(error);
      return NextResponse.json(
        { message: "Failed to fetch notifications" },
        { status: 500 },
      );
    }
  },
);

import { Role } from "@/generated/prisma/enums";
import { withRoles } from "@/lib/auth/with-roles";
import { markAsReadSchema } from "@/lib/validators/notification.validator";
import { NotificationRepository } from "@/repositories/notification.repository";
import { NextRequest, NextResponse } from "next/server";
import { z, ZodError } from "zod";

function normalizeNotificationActionUrl(
  actionUrl: string | null,
): string | null {
  if (!actionUrl) return null;

  const mapPathToFrontend = (path: string): string => {
    if (path.startsWith("/api/chat/")) {
      return path.replace("/api/chat/", "/chat/");
    }

    if (/^\/api\/universities\/[^/]+\/reviews\/?$/.test(path)) {
      return "/dashboard/university/reviews";
    }

    return path;
  };

  if (actionUrl.startsWith("/")) {
    return mapPathToFrontend(actionUrl);
  }

  try {
    const parsed = new URL(actionUrl);
    return mapPathToFrontend(parsed.pathname);
  } catch {
    return actionUrl;
  }
}

export const GET = withRoles(
  [Role.Student, Role.University, Role.Admin],
  async (_request: NextRequest, context, auth) => {
    try {
      const { id } = await context.params;

      if (!z.uuid().safeParse(id).success) {
        return NextResponse.json(
          { message: "Invalid notification id" },
          { status: 400 },
        );
      }

      const notification = await NotificationRepository.getById(id);
      if (!notification) {
        return NextResponse.json(
          { message: "Notification not found" },
          { status: 404 },
        );
      }

      if (notification.userId !== auth.userId && auth.role !== Role.Admin) {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
      }

      return NextResponse.json(
        {
          ...notification,
          actionUrl: normalizeNotificationActionUrl(notification.actionUrl),
        },
        { status: 200 },
      );
    } catch (error) {
      console.error(error);
      return NextResponse.json(
        { message: "Failed to fetch notification" },
        { status: 500 },
      );
    }
  },
);

export const PATCH = withRoles(
  [Role.Student, Role.University, Role.Admin],
  async (request: NextRequest, context, auth) => {
    try {
      const { id } = await context.params;

      if (!z.uuid().safeParse(id).success) {
        return NextResponse.json(
          { message: "Invalid notification id" },
          { status: 400 },
        );
      }

      const notification = await NotificationRepository.getById(id);
      if (!notification) {
        return NextResponse.json(
          { message: "Notification not found" },
          { status: 404 },
        );
      }

      if (notification.userId !== auth.userId && auth.role !== Role.Admin) {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
      }

      const body = await request.json();
      const parsed = markAsReadSchema.parse(body);

      const updated = await NotificationRepository.markAsRead(id, parsed);
      return NextResponse.json(updated, { status: 200 });
    } catch (error) {
      if (error instanceof ZodError) {
        return NextResponse.json({ message: error.message }, { status: 400 });
      }

      console.error(error);
      return NextResponse.json(
        { message: "Failed to update notification" },
        { status: 500 },
      );
    }
  },
);

export const DELETE = withRoles(
  [Role.Student, Role.University, Role.Admin],
  async (_request: NextRequest, context, auth) => {
    try {
      const { id } = await context.params;

      if (!z.uuid().safeParse(id).success) {
        return NextResponse.json(
          { message: "Invalid notification id" },
          { status: 400 },
        );
      }

      const notification = await NotificationRepository.getById(id);
      if (!notification) {
        return NextResponse.json(
          { message: "Notification not found" },
          { status: 404 },
        );
      }

      if (notification.userId !== auth.userId && auth.role !== Role.Admin) {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
      }

      await NotificationRepository.deleteNotification(id);
      return NextResponse.json(
        { message: "Notification deleted" },
        { status: 200 },
      );
    } catch (error) {
      console.error(error);
      return NextResponse.json(
        { message: "Failed to delete notification" },
        { status: 500 },
      );
    }
  },
);

import { Role } from "@/generated/prisma/enums";
import { withRoles } from "@/lib/auth/with-roles";
import { pollingEventStream } from "@/lib/sse";
import { listNotificationsQuerySchema } from "@/lib/validators/notification.validator";
import { NotificationRepository } from "@/repositories/notification.repository";
import { NextRequest, NextResponse } from "next/server";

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

function normalizeNotification<T extends { actionUrl: string | null }>(
  notification: T,
): T {
  return {
    ...notification,
    actionUrl: normalizeNotificationActionUrl(notification.actionUrl),
  };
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
        const normalizedNotifications = notifications.map(
          normalizeNotification,
        );

        const unreadCount = await NotificationRepository.getUnreadCount(
          auth.userId,
        );

        return NextResponse.json(
          { notifications: normalizedNotifications, unreadCount },
          { status: 200 },
        );
      }

      let lastSeen = parsedQuery.after;

      return pollingEventStream(
        request.signal,
        [{ event: "ready", data: { userId: auth.userId, reconnect: true } }],
        async () => {
          const next = await NotificationRepository.getByUserId(auth.userId, {
            take: 100,
            after: lastSeen,
          });
          if (next.length === 0) return null;

          lastSeen = next[next.length - 1].createdAt.toISOString();
          return {
            event: "notifications",
            data: next.map(normalizeNotification),
          };
        },
      );
    } catch (error) {
      console.error(error);
      return NextResponse.json(
        { message: "Failed to fetch notifications" },
        { status: 500 },
      );
    }
  },
);

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { apiFetch } from "@/lib/api";

type NotificationItem = {
  id: string;
  title: string;
  message: string;
  actionUrl: string | null;
  isRead: boolean;
  createdAt: string;
};

type NotificationResponse = {
  notifications: NotificationItem[];
  unreadCount: number;
};

type StreamState = "connecting" | "live" | "reconnecting";

function relativeTime(value: string): string {
  const time = new Date(value).getTime();
  const now = Date.now();
  const diffMs = Math.max(0, now - time);
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;

  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}h ago`;

  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay}d ago`;
}

export function UserNotificationsMenu() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [streamState, setStreamState] = useState<StreamState>("connecting");
  const lastSeenRef = useRef<string | undefined>(undefined);
  const reconnectTimerRef = useRef<number | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  const loadNotifications = useCallback(async () => {
    try {
      const payload = await apiFetch<NotificationResponse>(
        "/api/notifications?take=8",
      );
      setNotifications(payload.notifications);
      setUnreadCount(payload.unreadCount);
      lastSeenRef.current = payload.notifications[0]?.createdAt;
    } catch {
      // Keep navbar resilient if notifications fail.
    } finally {
      setLoading(false);
    }
  }, []);

  const closeStream = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }

    if (reconnectTimerRef.current !== null) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
  }, []);

  const openStream = useCallback(() => {
    closeStream();
    setStreamState("connecting");

    const params = new URLSearchParams({
      stream: "1",
      take: "100",
    });

    if (lastSeenRef.current) {
      params.set("after", lastSeenRef.current);
    }

    const eventSource = new EventSource(
      `/api/notifications?${params.toString()}`,
    );
    eventSourceRef.current = eventSource;

    eventSource.addEventListener("ready", () => {
      setLoading(false);
      setStreamState("live");
    });

    eventSource.addEventListener("notifications", (event) => {
      try {
        const incoming = JSON.parse(
          (event as MessageEvent).data,
        ) as NotificationItem[];

        if (!Array.isArray(incoming) || incoming.length === 0) return;

        setNotifications((prev) => {
          const merged = [...incoming, ...prev];
          const deduped = merged.filter(
            (item, index, array) =>
              array.findIndex((candidate) => candidate.id === item.id) ===
              index,
          );

          const sorted = deduped
            .sort(
              (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime(),
            )
            .slice(0, 8);

          lastSeenRef.current = sorted[0]?.createdAt;
          return sorted;
        });

        setUnreadCount(
          (prev) => prev + incoming.filter((item) => !item.isRead).length,
        );
        setStreamState("live");
      } catch {
        // Ignore malformed payloads and keep stream alive.
      }
    });

    eventSource.onerror = () => {
      setStreamState("reconnecting");
      closeStream();
      void loadNotifications();

      reconnectTimerRef.current = window.setTimeout(() => {
        openStream();
      }, 2000);
    };
  }, [closeStream, loadNotifications]);

  useEffect(() => {
    void loadNotifications();
    openStream();

    return () => {
      closeStream();
    };
  }, [closeStream, loadNotifications, openStream]);

  const unreadItems = useMemo(
    () => notifications.filter((item) => !item.isRead).length,
    [notifications],
  );

  const markAsRead = async (id: string) => {
    try {
      await apiFetch(`/api/notifications/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ isRead: true }),
      });

      setNotifications((prev) =>
        prev.map((item) => (item.id === id ? { ...item, isRead: true } : item)),
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch {
      // Keep menu responsive even if update fails.
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" aria-label="Notifications">
          <span className="relative inline-flex">
            <Bell className="size-4" />
            {unreadCount > 0 ? (
              <span className="absolute -right-2 -top-2 inline-flex min-h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-semibold text-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            ) : null}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Notifications</span>
          <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
            <span
              className={`inline-block size-1.5 rounded-full ${
                streamState === "live"
                  ? "bg-emerald-500"
                  : streamState === "reconnecting"
                    ? "bg-amber-500"
                    : "bg-sky-500"
              }`}
            />
            {streamState}
            <span>{unreadItems} unread</span>
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {loading ? (
          <DropdownMenuItem disabled>Loading...</DropdownMenuItem>
        ) : null}

        {!loading && notifications.length === 0 ? (
          <DropdownMenuItem disabled>No notifications yet</DropdownMenuItem>
        ) : null}

        {!loading
          ? notifications.map((notification) => (
              <DropdownMenuItem
                key={notification.id}
                className="flex-col items-start gap-1"
                onSelect={(event) => {
                  event.preventDefault();
                  if (!notification.isRead) {
                    void markAsRead(notification.id);
                  }
                }}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <p className="text-sm font-medium">{notification.title}</p>
                  <span className="text-[11px] text-muted-foreground">
                    {relativeTime(notification.createdAt)}
                  </span>
                </div>
                <p className="line-clamp-2 text-xs text-muted-foreground">
                  {notification.message}
                </p>
                {notification.actionUrl ? (
                  <Link
                    href={notification.actionUrl}
                    className="text-xs text-primary hover:underline"
                  >
                    Open
                  </Link>
                ) : null}
              </DropdownMenuItem>
            ))
          : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
const NOTIFICATIONS_QUERY_KEY = ["notifications", "menu", 8] as const;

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
  const queryClient = useQueryClient();
  const [streamState, setStreamState] = useState<StreamState>("connecting");
  const lastSeenRef = useRef<string | undefined>(undefined);
  const reconnectTimerRef = useRef<number | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  const notificationsQuery = useQuery({
    queryKey: NOTIFICATIONS_QUERY_KEY,
    queryFn: () => apiFetch<NotificationResponse>("/api/notifications?take=8"),
    refetchOnWindowFocus: false,
  });

  const notifications = useMemo(
    () => notificationsQuery.data?.notifications ?? [],
    [notificationsQuery.data?.notifications],
  );
  const unreadCount = notificationsQuery.data?.unreadCount ?? 0;
  const loading = notificationsQuery.isLoading;

  useEffect(() => {
    lastSeenRef.current = notifications[0]?.createdAt;
  }, [notifications]);

  const refreshNotifications = useCallback(async () => {
    try {
      await queryClient.invalidateQueries({
        queryKey: NOTIFICATIONS_QUERY_KEY,
      });
    } catch {
      // Keep navbar resilient if notifications fail.
    }
  }, [queryClient]);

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

  const openStream = useCallback(
    function openStreamInternal() {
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
        setStreamState("live");
      });

      eventSource.addEventListener("notifications", (event) => {
        try {
          const incoming = JSON.parse(
            (event as MessageEvent).data,
          ) as NotificationItem[];

          if (!Array.isArray(incoming) || incoming.length === 0) return;

          queryClient.setQueryData<NotificationResponse | undefined>(
            NOTIFICATIONS_QUERY_KEY,
            (current) => {
              const existing = current?.notifications ?? [];
              const merged = [...incoming, ...existing];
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

              const currentUnread = current?.unreadCount ?? 0;
              const newUnread = incoming.filter((item) => !item.isRead).length;

              lastSeenRef.current = sorted[0]?.createdAt;

              return {
                notifications: sorted,
                unreadCount: currentUnread + newUnread,
              };
            },
          );
          setStreamState("live");
        } catch {
          // Ignore malformed payloads and keep stream alive.
        }
      });

      eventSource.onerror = () => {
        setStreamState("reconnecting");
        closeStream();
        void refreshNotifications();

        reconnectTimerRef.current = window.setTimeout(() => {
          openStreamInternal();
        }, 2000);
      };
    },
    [closeStream, queryClient, refreshNotifications],
  );

  useEffect(() => {
    openStream();

    return () => {
      closeStream();
    };
  }, [closeStream, openStream]);

  const unreadItems = useMemo(
    () => notifications.filter((item) => !item.isRead).length,
    [notifications],
  );

  const markAsReadMutation = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/api/notifications/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ isRead: true }),
      }),
    onSuccess: (_, id) => {
      queryClient.setQueryData<NotificationResponse | undefined>(
        NOTIFICATIONS_QUERY_KEY,
        (current) => {
          if (!current) return current;

          const nextNotifications = current.notifications.map((item) =>
            item.id === id ? { ...item, isRead: true } : item,
          );

          return {
            notifications: nextNotifications,
            unreadCount: Math.max(0, current.unreadCount - 1),
          };
        },
      );
    },
  });

  const markAsRead = async (id: string) => {
    try {
      await markAsReadMutation.mutateAsync(id);
    } catch {
      // Keep menu responsive even if update fails.
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          aria-label="Notifications"
          className="relative border-border/60"
        >
          <span className="relative inline-flex">
            <Bell className="size-4" />
            {unreadCount > 0 ? (
              <span className="absolute -right-2 -top-2 inline-flex min-h-4 min-w-4 animate-pulse-soft items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-semibold text-white shadow-sm shadow-rose-600/40">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            ) : null}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-80 border-border/60 bg-card/95 backdrop-blur-xl"
      >
        <DropdownMenuLabel className="flex items-center justify-between">
          <span className="font-semibold">Notifications</span>
          <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
            <span
              className={`inline-block size-1.5 rounded-full ${
                streamState === "live"
                  ? "bg-success"
                  : streamState === "reconnecting"
                    ? "bg-warning"
                    : "bg-info"
              }`}
            />
            {streamState}
            <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium">
              {unreadItems} unread
            </span>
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

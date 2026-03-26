"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";

type ChatListItem = {
  id: string;
  studentId: string;
  universityId: string;
  createdAt: string;
  lastMessage: {
    id: string;
    senderId: string;
    encryptedMessage: string;
    createdAt: string;
  } | null;
};

type StreamState = "connecting" | "live" | "reconnecting";
const CHAT_LIST_QUERY_KEY = ["chat", "list"] as const;

function extractPreview(encryptedMessage: string): string {
  try {
    const parsed = JSON.parse(encryptedMessage) as { ciphertext?: string };
    if (!parsed.ciphertext) return "Encrypted message";

    const decoded = atob(parsed.ciphertext);
    return decoded || "Encrypted message";
  } catch {
    return "Encrypted message";
  }
}

export default function UserChatListPage() {
  const queryClient = useQueryClient();
  const [streamState, setStreamState] = useState<StreamState>("connecting");
  const reconnectTimerRef = useRef<number | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  const chatsQuery = useQuery({
    queryKey: CHAT_LIST_QUERY_KEY,
    queryFn: () => apiFetch<ChatListItem[]>("/api/chat"),
  });

  const chats = chatsQuery.data ?? [];
  const error = chatsQuery.error as Error | null;
  const loading = chatsQuery.isLoading;

  const refreshChats = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: CHAT_LIST_QUERY_KEY });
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

      const eventSource = new EventSource("/api/chat?stream=1");
      eventSourceRef.current = eventSource;

      eventSource.addEventListener("ready", () => {
        setStreamState("live");
      });

      eventSource.addEventListener("chats", (event) => {
        try {
          const incoming = JSON.parse(
            (event as MessageEvent).data,
          ) as ChatListItem[];
          if (!Array.isArray(incoming)) return;

          queryClient.setQueryData(CHAT_LIST_QUERY_KEY, incoming);
          setStreamState("live");
        } catch {
          // Ignore malformed stream payloads.
        }
      });

      eventSource.onerror = () => {
        setStreamState("reconnecting");
        closeStream();
        void refreshChats();

        reconnectTimerRef.current = window.setTimeout(() => {
          openStreamInternal();
        }, 2000);
      };
    },
    [closeStream, queryClient, refreshChats],
  );

  useEffect(() => {
    openStream();

    return () => {
      closeStream();
    };
  }, [closeStream, openStream]);

  return (
    <div className="mx-auto max-w-6xl px-6 py-8 space-y-6">
      <PageHeader
        title="Chats"
        subtitle="Your recent conversations with universities, updated live."
        badge={
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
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
          </span>
        }
      />

      {error ? (
        <p className="text-sm text-destructive">{error.message}</p>
      ) : null}
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading chats...</p>
      ) : null}

      {!loading && chats.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-sm text-muted-foreground">
            No chats yet. Start by opening a university and sending your first
            message.
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-3">
        {chats.map((chat) => (
          <Link key={chat.id} href={`/chat/${chat.id}`}>
            <Card className="transition-colors hover:bg-muted/40">
              <CardContent className="flex items-center justify-between gap-4 py-4">
                <div className="space-y-1">
                  <p className="text-sm font-semibold">
                    Conversation #{chat.id.slice(0, 8)}
                  </p>
                  <p className="line-clamp-1 text-xs text-muted-foreground">
                    {chat.lastMessage
                      ? extractPreview(chat.lastMessage.encryptedMessage)
                      : "No messages yet"}
                  </p>
                </div>
                <span className="text-xs text-muted-foreground">Open</span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

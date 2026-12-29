"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "motion/react";
import { MessageSquareText, MessageCircleMore } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/providers/auth-provider";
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
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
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
  if (!authLoading && !user) {
    router.replace("/login");
    return null;
  }
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <motion.section
        className="relative"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >

        <div className="relative space-y-4">
          <PageHeader
            title="Messages"
            subtitle="Your recent conversations with universities, updated live."
            badge={
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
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
              </span>
            }
          />

        </div>
      </motion.section>

      {error ? (
        <p className="text-sm text-destructive">{error.message}</p>
      ) : null}
      {loading ? (
        <div className="grid gap-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <motion.div
              key={`chat-list-skeleton-${idx}`}
              className="h-24 rounded-xl border border-border bg-muted/60"
              animate={{ opacity: [0.45, 0.8, 0.45] }}
              transition={{ duration: 1.8, repeat: Infinity, delay: idx * 0.1 }}
            />
          ))}
        </div>
      ) : null}

      {!loading && chats.length === 0 ? (
        <Card className="rounded-xl border border-border">
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            <div className="mx-auto mb-3 grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
              <MessageSquareText className="size-6" />
            </div>
            No chats yet. Start by opening a university and sending your first
            message.
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-3">
        {chats.map((chat, idx) => (
          <motion.div
            key={chat.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.03 }}
          >
            <Link href={`/chat/${chat.id}`}>
              <Card className="rounded-xl border border-border transition-all hover:bg-muted/30">
                <CardContent className="flex items-center justify-between gap-4 py-4">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                      <MessageCircleMore className="size-4" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <p className="text-sm font-semibold">
                        Conversation #{chat.id.slice(0, 8)}
                      </p>
                      <p className="line-clamp-1 text-xs text-muted-foreground">
                        {chat.lastMessage
                          ? extractPreview(chat.lastMessage.encryptedMessage)
                          : "No messages yet"}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground">Open</span>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

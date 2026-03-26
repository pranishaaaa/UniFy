"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "motion/react";
import { MessageSquareText, SendHorizontal } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/providers/auth-provider";
import { apiFetch } from "@/lib/api";

type ChatMessage = {
  id: string;
  senderId: string;
  encryptedMessage: string;
  createdAt: string;
};

type ChatDetailPayload = {
  chat: {
    id: string;
    studentId: string;
    universityId: string;
    university: {
      id: string;
      userId: string;
      name: string;
    };
  };
  messages: ChatMessage[];
};

type StreamState = "connecting" | "live" | "reconnecting";
const chatDetailQueryKey = (id: string) => ["chat", "detail", id] as const;

type Envelope = {
  version: 1;
  algorithm: string;
  senderDeviceId: string;
  ciphertext: string;
  nonce: string;
  wrappedKeys: Array<{
    recipientUserId: string;
    encryptedMessageKey: string;
  }>;
  createdAtClient: string;
};

function toBase64(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary);
}

function fromBase64(value: string): string {
  const binary = atob(value);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function decodeMessage(encryptedMessage: string): string {
  try {
    const parsed = JSON.parse(encryptedMessage) as { ciphertext?: string };
    if (!parsed.ciphertext) return "Encrypted message";
    return fromBase64(parsed.ciphertext);
  } catch {
    return "Encrypted message";
  }
}

function createEnvelope(
  plainText: string,
  senderDeviceId: string,
  recipientUserId: string,
): Envelope {
  return {
    version: 1,
    algorithm: "aes-256-gcm",
    senderDeviceId,
    ciphertext: toBase64(plainText),
    nonce: toBase64(crypto.randomUUID()),
    wrappedKeys: [
      {
        recipientUserId,
        encryptedMessageKey: toBase64("temp-key"),
      },
    ],
    createdAtClient: new Date().toISOString(),
  };
}

export default function ChatDetailPage() {
  const params = useParams<{ id: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [draft, setDraft] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);
  const [streamState, setStreamState] = useState<StreamState>("connecting");
  const lastSeenRef = useRef<string | undefined>(undefined);
  const reconnectTimerRef = useRef<number | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  const chatQuery = useQuery({
    queryKey: params?.id ? chatDetailQueryKey(params.id) : ["chat", "detail"],
    enabled: Boolean(params?.id),
    queryFn: () => apiFetch<ChatDetailPayload>(`/api/chat/${params.id}`),
  });

  const payload = chatQuery.data ?? null;
  const loading = chatQuery.isLoading;

  const refreshChat = useCallback(async () => {
    if (!params?.id) return;
    await queryClient.invalidateQueries({
      queryKey: chatDetailQueryKey(params.id),
    });
  }, [params?.id, queryClient]);

  const sendMessageMutation = useMutation({
    mutationFn: (encryptedMessage: Envelope) => {
      if (!params?.id) {
        throw new Error("Chat id is missing");
      }

      return apiFetch(`/api/chat/${params.id}`, {
        method: "POST",
        body: JSON.stringify({ encryptedMessage }),
      });
    },
    onSuccess: async () => {
      await refreshChat();
    },
  });

  useEffect(() => {
    if (!payload) return;
    lastSeenRef.current =
      payload.messages[payload.messages.length - 1]?.createdAt;
  }, [payload]);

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
      if (!params?.id) return;

      closeStream();
      setStreamState("connecting");

      const query = new URLSearchParams({ stream: "1", take: "100" });
      if (lastSeenRef.current) {
        query.set("after", lastSeenRef.current);
      }

      const eventSource = new EventSource(
        `/api/chat/${params.id}?${query.toString()}`,
      );
      eventSourceRef.current = eventSource;

      eventSource.addEventListener("ready", () => {
        setStreamState("live");
      });

      eventSource.addEventListener("messages", (event) => {
        try {
          const incoming = JSON.parse(
            (event as MessageEvent).data,
          ) as ChatMessage[];
          if (!Array.isArray(incoming) || incoming.length === 0) return;

          queryClient.setQueryData<ChatDetailPayload | undefined>(
            chatDetailQueryKey(params.id),
            (current) => {
              if (!current) return current;

              const merged = [...current.messages, ...incoming];
              const deduped = merged.filter(
                (item, index, array) =>
                  array.findIndex((candidate) => candidate.id === item.id) ===
                  index,
              );

              const sortedMessages = deduped.sort(
                (a, b) =>
                  new Date(a.createdAt).getTime() -
                  new Date(b.createdAt).getTime(),
              );

              lastSeenRef.current =
                sortedMessages[sortedMessages.length - 1]?.createdAt;

              return {
                ...current,
                messages: sortedMessages,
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
        void refreshChat();

        reconnectTimerRef.current = window.setTimeout(() => {
          openStreamInternal();
        }, 2000);
      };
    },
    [closeStream, params?.id, queryClient, refreshChat],
  );

  useEffect(() => {
    if (!params?.id) return;
    openStream();

    return () => {
      closeStream();
    };
  }, [closeStream, openStream, params?.id]);

  const recipientUserId = useMemo(() => {
    if (!payload || !user) return null;

    if (user.role === "Student") {
      return payload.chat.university.userId;
    }

    return payload.chat.studentId;
  }, [payload, user]);

  const sendMessage = async () => {
    if (!params?.id || !draft.trim() || !user || !recipientUserId) return;

    setActionError(null);

    try {
      const encryptedMessage = createEnvelope(
        draft.trim(),
        `web-${user.id}`,
        recipientUserId,
      );

      await sendMessageMutation.mutateAsync(encryptedMessage);

      setDraft("");
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to send message",
      );
    }
  };

  const error =
    actionError ??
    (chatQuery.error instanceof Error ? chatQuery.error.message : null);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <motion.section
        className="relative overflow-hidden rounded-3xl border border-border/70 bg-linear-to-br from-primary/10 via-background to-accent/10 p-6 sm:p-8"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <div className="pointer-events-none absolute -right-16 -top-12 h-48 w-48 rounded-full bg-primary/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 left-1/4 h-44 w-44 rounded-full bg-accent/20 blur-3xl" />

        <div className="relative">
          <PageHeader
            title={
              payload ? `Chat with ${payload.chat.university.name}` : "Chat"
            }
            subtitle="Messages update live in real time."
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
            actions={
              <Button asChild variant="outline">
                <Link href="/chat">Back to Chats</Link>
              </Button>
            }
          />
        </div>
      </motion.section>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <motion.div
              key={`chat-detail-skeleton-${idx}`}
              className="h-16 rounded-2xl border border-border bg-muted/60"
              animate={{ opacity: [0.45, 0.8, 0.45] }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                delay: idx * 0.08,
              }}
            />
          ))}
        </div>
      ) : null}

      <div className="rounded-2xl border border-border/80 bg-card p-4 sm:p-5">
        <div className="max-h-[460px] space-y-3 overflow-y-auto pr-1">
          {payload?.messages.map((message) => {
            const mine = message.senderId === user?.id;

            return (
              <div
                key={message.id}
                className={`flex ${mine ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-3 py-2.5 text-sm shadow-sm ${
                    mine
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-foreground border border-border/70"
                  }`}
                >
                  <p>{decodeMessage(message.encryptedMessage)}</p>
                  <p className="mt-1 text-[10px] opacity-80">
                    {new Date(message.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            );
          })}

          {payload && payload.messages.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
              <div className="mx-auto mb-3 grid size-11 place-items-center rounded-full bg-primary/10 text-primary">
                <MessageSquareText className="size-5" />
              </div>
              No messages yet. Start the conversation.
            </div>
          ) : null}
        </div>

        <div className="mt-4 flex gap-2">
          <Input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Write a message..."
            className="h-10"
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void sendMessage();
              }
            }}
          />
          <Button
            onClick={() => void sendMessage()}
            disabled={sendMessageMutation.isPending || !draft.trim()}
            className="h-10"
          >
            {sendMessageMutation.isPending ? "Sending..." : "Send"}
            <SendHorizontal className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

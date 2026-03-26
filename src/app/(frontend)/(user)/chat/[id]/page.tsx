"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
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
  return btoa(unescape(encodeURIComponent(value)));
}

function fromBase64(value: string): string {
  return decodeURIComponent(escape(atob(value)));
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

  const [payload, setPayload] = useState<ChatDetailPayload | null>(null);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastSeenRef = useRef<string | undefined>(undefined);

  const load = useCallback(async () => {
    if (!params?.id) return;

    try {
      const data = await apiFetch<ChatDetailPayload>(`/api/chat/${params.id}`);
      setPayload(data);
      lastSeenRef.current = data.messages[data.messages.length - 1]?.createdAt;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load chat");
    } finally {
      setLoading(false);
    }
  }, [params?.id]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!params?.id) return;

    const query = new URLSearchParams({ stream: "1", take: "100" });
    if (lastSeenRef.current) {
      query.set("after", lastSeenRef.current);
    }

    const eventSource = new EventSource(
      `/api/chat/${params.id}?${query.toString()}`,
    );

    eventSource.addEventListener("messages", (event) => {
      try {
        const incoming = JSON.parse(
          (event as MessageEvent).data,
        ) as ChatMessage[];
        if (!Array.isArray(incoming) || incoming.length === 0) return;

        setPayload((prev) => {
          if (!prev) return prev;

          const merged = [...prev.messages, ...incoming];
          const deduped = merged.filter(
            (item, index, array) =>
              array.findIndex((candidate) => candidate.id === item.id) ===
              index,
          );

          const sortedMessages = deduped.sort(
            (a, b) =>
              new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
          );
          lastSeenRef.current =
            sortedMessages[sortedMessages.length - 1]?.createdAt;

          return {
            ...prev,
            messages: sortedMessages,
          };
        });
      } catch {
        // Ignore malformed payloads and keep stream alive.
      }
    });

    eventSource.onerror = () => {
      // Keep chat in sync if stream drops.
      void load();
    };

    return () => {
      eventSource.close();
    };
  }, [params?.id, load]);

  const recipientUserId = useMemo(() => {
    if (!payload || !user) return null;

    if (user.role === "Student") {
      return payload.chat.university.userId;
    }

    return payload.chat.studentId;
  }, [payload, user]);

  const sendMessage = async () => {
    if (!params?.id || !draft.trim() || !user || !recipientUserId) return;

    setSending(true);
    setError(null);

    try {
      const encryptedMessage = createEnvelope(
        draft.trim(),
        `web-${user.id}`,
        recipientUserId,
      );

      await apiFetch(`/api/chat/${params.id}`, {
        method: "POST",
        body: JSON.stringify({ encryptedMessage }),
      });

      setDraft("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-6 py-8 space-y-6">
      <PageHeader
        title={payload ? `Chat with ${payload.chat.university.name}` : "Chat"}
        subtitle="Messages update live in real time."
        actions={
          <Button asChild variant="outline">
            <Link href="/chat">Back to Chats</Link>
          </Button>
        }
      />

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading conversation...</p>
      ) : null}

      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
          {payload?.messages.map((message) => {
            const mine = message.senderId === user?.id;

            return (
              <div
                key={message.id}
                className={`flex ${mine ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-xl px-3 py-2 text-sm ${
                    mine
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-foreground"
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
            <p className="text-sm text-muted-foreground">No messages yet.</p>
          ) : null}
        </div>

        <div className="mt-4 flex gap-2">
          <Input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Write a message..."
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void sendMessage();
              }
            }}
          />
          <Button
            onClick={() => void sendMessage()}
            disabled={sending || !draft.trim()}
          >
            {sending ? "Sending..." : "Send"}
          </Button>
        </div>
      </div>
    </div>
  );
}

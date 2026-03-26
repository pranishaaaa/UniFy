"use client";

import { useEffect, useState } from "react";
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
  const [chats, setChats] = useState<ChatListItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await apiFetch<ChatListItem[]>("/api/chat");
        setChats(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load chats");
      } finally {
        setLoading(false);
      }
    };

    void load();

    const eventSource = new EventSource("/api/chat?stream=1");

    eventSource.addEventListener("ready", () => {
      setLoading(false);
    });

    eventSource.addEventListener("chats", (event) => {
      try {
        const incoming = JSON.parse(
          (event as MessageEvent).data,
        ) as ChatListItem[];
        if (!Array.isArray(incoming)) return;

        setChats(incoming);
        setLoading(false);
      } catch {
        // Ignore malformed stream payloads.
      }
    });

    eventSource.onerror = () => {
      // Keep in sync if stream disconnects.
      void load();
    };

    return () => {
      eventSource.close();
    };
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-6 py-8 space-y-6">
      <PageHeader
        title="Chats"
        subtitle="Your recent conversations with universities, updated live."
      />

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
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

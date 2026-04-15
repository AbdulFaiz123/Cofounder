"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  doc,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { useAuth } from "@/lib/useAuth";
import type { ChatMessage } from "@/types/message";

export default function ChatPage() {
  const router = useRouter();
  const params = useParams<{ chatId: string }>();
  const { user, loading: authLoading } = useAuth();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const chatId = params.chatId;

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!chatId) return;

    const messagesRef = collection(db, "chats", chatId, "messages");
    const q = query(messagesRef, orderBy("createdAt", "asc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const nextMessages: ChatMessage[] = snapshot.docs.map((snap) => ({
        id: snap.id,
        ...(snap.data() as Omit<ChatMessage, "id">),
      }));

      setMessages(nextMessages);
    });

    return () => unsubscribe();
  }, [chatId]);
  async function handleSend(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!user || !text.trim()) return;

    try {
      setSending(true);

      const token = await user.getIdToken();

      const response = await fetch("/api/chat/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          chatId,
          text,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to send message.");
      }

      setText("");
    } catch (error) {
      console.error(error);
    } finally {
      setSending(false);
    }
  }

  if (authLoading) {
    return <main className="min-h-screen flex items-center justify-center">Loading chat...</main>;
  }

  if (!user) return null;

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="mx-auto max-w-3xl rounded-2xl bg-white shadow">
        <div className="border-b p-4 flex items-center justify-between">
          <h1 className="text-xl font-bold">Chat</h1>
          <button
            onClick={() => router.push("/matches")}
            className="rounded-lg border px-4 py-2"
          >
            Back
          </button>
        </div>

        <div className="h-[450px] overflow-y-auto p-4 space-y-3">
          {messages.length === 0 ? (
            <p className="text-sm text-gray-500">No messages yet. Start the conversation.</p>
          ) : (
            messages.map((message) => {
              const isMine = message.senderId === user.uid;

              return (
                <div
                  key={message.id}
                  className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${isMine
                    ? "ml-auto bg-black text-white"
                    : "bg-gray-100 text-gray-900"
                    }`}
                >
                  {message.text}
                </div>
              );
            })
          )}
        </div>

        <form onSubmit={handleSend} className="border-t p-4 flex gap-3">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a message..."
            className="flex-1 rounded-lg border px-3 py-2"
          />
          <button
            type="submit"
            disabled={sending}
            className="rounded-lg bg-black px-4 py-2 text-white disabled:opacity-60"
          >
            {sending ? "Sending..." : "Send"}
          </button>
        </form>
      </div>
    </main>
  );
}
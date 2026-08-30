"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { motion } from "framer-motion";
import { Bot, Loader2, SendHorizontal, Sparkles, UserRound, X } from "lucide-react";
import { api } from "@/lib/api";
import type { ChatMessage, UserSession } from "@/lib/types";

const initialMessages: ChatMessage[] = [
  {
    id: "assistant-welcome",
    role: "assistant",
    content: "Hi, I can help with services, salon details, or booking an appointment conversationally."
  }
];

function createMessage(role: ChatMessage["role"], content: string): ChatMessage {
  return {
    id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    role,
    content
  };
}

function parseMarkdownTable(content: string) {
  const lines = content.split(/\r?\n/);
  const headerIndex = lines.findIndex((line, index) => {
    const nextLine = lines[index + 1] ?? "";
    return line.trim().startsWith("|") && nextLine.includes("---");
  });

  if (headerIndex === -1) return null;

  const before = lines.slice(0, headerIndex).join("\n").trim();
  const tableLines = lines.slice(headerIndex).filter((line) => line.trim().startsWith("|"));
  const afterIndex = headerIndex + tableLines.length;
  const after = lines.slice(afterIndex).join("\n").trim();
  const rows = tableLines
    .filter((line) => !line.includes("---"))
    .map((line) =>
      line
        .trim()
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map((cell) => cell.trim())
    );

  if (rows.length < 2) return null;

  return {
    before,
    headers: rows[0],
    rows: rows.slice(1),
    after
  };
}

function MessageContent({ content, isUser }: { content: string; isUser: boolean }) {
  const table = !isUser ? parseMarkdownTable(content) : null;

  if (!table) {
    return <p className="whitespace-pre-line">{content}</p>;
  }

  return (
    <div className="grid gap-3">
      {table.before ? <p className="whitespace-pre-line">{table.before}</p> : null}
      <div className="overflow-x-auto rounded-xl border border-ink/10">
        <table className="w-full min-w-[13rem] text-left text-xs">
          <thead className="bg-cream text-ink/58">
            <tr>
              {table.headers.map((header) => (
                <th key={header} className="px-3 py-2 font-bold uppercase tracking-[0.12em]">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {table.rows.map((row, rowIndex) => (
              <tr key={`${row.join("-")}-${rowIndex}`}>
                {row.map((cell, cellIndex) => (
                  <td key={`${cell}-${cellIndex}`} className="px-3 py-2 align-top text-ink/72">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.after ? <p className="whitespace-pre-line">{table.after}</p> : null}
    </div>
  );
}

export function ChatAssistant() {
  const [user, setUser] = useState<UserSession | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function openAssistant() {
      setIsOpen(true);
    }

    function syncUser() {
      const session = api.getUserSession();
      setUser(session);
      setError("");
      setMessages(initialMessages);
      if (session?.id) {
        void api.resetAssistantMemory(session.id);
      }
    }

    syncUser();
    window.addEventListener("salon-auth-change", syncUser);
    window.addEventListener("storage", syncUser);
    window.addEventListener("salon-open-assistant", openAssistant);

    return () => {
      window.removeEventListener("salon-auth-change", syncUser);
      window.removeEventListener("storage", syncUser);
      window.removeEventListener("salon-open-assistant", openAssistant);
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isSending]);

  async function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = input.trim();
    if (!query || isSending) return;

    const userMessage = createMessage("user", query);
    setMessages((current) => [...current, userMessage]);
    setInput("");
    setError("");
    setIsSending(true);

    try {
      const answer = await api.askAssistant(query, user?.id);
      setMessages((current) => [...current, createMessage("assistant", answer)]);
      window.dispatchEvent(new Event("salon-booking-created"));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "The AI assistant is unavailable right now.");
    } finally {
      setIsSending(false);
    }
  }

  if (!isOpen) return null;

  return (
    <motion.section
      className="fixed bottom-4 right-4 z-[80] w-[min(calc(100vw-2rem),22rem)] cursor-default rounded-[1.5rem] border border-ink/10 bg-white p-4 shadow-soft"
      drag
      dragMomentum={false}
      initial={{ opacity: 0, scale: 0.94, y: 24 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94, y: 24 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-berry">
            <Sparkles size={15} />
            AI Assistant
          </p>
          <h3 className="mt-2 font-display text-3xl font-semibold">Salon chat</h3>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-porcelain">
          <Bot size={18} />
        </span>
        <button
          aria-label="Close AI chat"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-porcelain text-ink transition hover:bg-ink hover:text-porcelain"
          onClick={() => setIsOpen(false)}
          type="button"
        >
          <X size={16} />
        </button>
      </div>

      <div className="mt-4 max-h-64 min-h-56 overflow-y-auto rounded-[1.25rem] border border-ink/10 bg-porcelain p-3">
        <div className="grid gap-3">
          {messages.map((message) => {
            const isUser = message.role === "user";

            return (
              <div key={message.id} className={`flex items-start gap-2 ${isUser ? "justify-end" : "justify-start"}`}>
                {!isUser ? (
                  <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-porcelain">
                    <Bot size={15} />
                  </span>
                ) : null}
                <div
                  className={`max-w-[82%] rounded-[1.25rem] px-4 py-3 text-sm leading-6 ${
                    isUser ? "bg-berry text-porcelain" : "bg-white text-ink/72"
                  }`}
                >
                  <MessageContent content={message.content} isUser={isUser} />
                </div>
                {isUser ? (
                  <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream text-ink">
                    <UserRound size={15} />
                  </span>
                ) : null}
              </div>
            );
          })}

          {isSending ? (
            <div className="flex items-center gap-2 text-sm font-semibold text-ink/52">
              <Loader2 className="animate-spin" size={16} />
              Thinking
            </div>
          ) : null}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <form className="mt-3 flex gap-2" onSubmit={submitMessage}>
        <input
          className="min-w-0 flex-1 rounded-full border border-ink/10 bg-porcelain px-4 py-2.5 text-sm outline-none ring-berry/20 focus:ring-4 disabled:opacity-60"
          disabled={isSending || !user?.id}
          onChange={(event) => setInput(event.target.value)}
          placeholder={user?.id ? "Ask about services or book by chat" : "Login to use the assistant"}
          value={input}
        />
        <button
          aria-label="Send message"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink text-porcelain transition hover:bg-berry disabled:cursor-not-allowed disabled:opacity-45"
          disabled={isSending || !input.trim() || !user?.id}
          type="submit"
        >
          {isSending ? <Loader2 className="animate-spin" size={18} /> : <SendHorizontal size={18} />}
        </button>
      </form>

      {error ? <p className="mt-3 text-sm leading-6 text-berry">{error}</p> : null}
    </motion.section>
  );
}

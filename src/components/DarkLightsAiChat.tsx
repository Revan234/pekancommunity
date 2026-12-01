"use client";

import { useState } from "react";
import { Bot, Send, Loader2, AlertCircle } from "lucide-react";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface DarkLightsAiChatProps {
  botName: string;
  avatarUrl?: string | null;
  welcomeMessage: string;
  isEnabled: boolean;
  maxMessageLength: number;
}

export function DarkLightsAiChat({
  botName,
  avatarUrl,
  welcomeMessage,
  isEnabled,
  maxMessageLength,
}: DarkLightsAiChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: welcomeMessage,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading || !isEnabled) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);
    setNotice(null);

    try {
      const res = await fetch("/api/ai/darklights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: nextMessages.slice(-6).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error || "Permintaan tidak dapat diproses saat ini.");
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: data.reply || "DarkLights AI sedang tidak tersedia.",
        },
      ]);
    } catch {
      setNotice("Koneksi ke DarkLights AI terganggu. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="border border-red-900/40 bg-[#0B0B0F]">
      {/* Chat Header */}
      <div className="flex items-center justify-between border-b border-white/10 bg-[#0E0E14] px-5 py-4">
        <div className="flex items-center gap-3">
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarUrl}
              alt={botName}
              className="h-9 w-9 border border-red-600/40 object-cover"
            />
          ) : (
            <span className="flex h-9 w-9 items-center justify-center border border-red-600/50 bg-red-600/15 text-red-500">
              <Bot className="h-4 w-4" />
            </span>
          )}
          <div>
            <h3 className="text-sm font-bold tracking-wide text-white">{botName}</h3>
            <p className="font-mono text-[10px] tracking-widest text-zinc-400 uppercase">
              {isEnabled ? "Online — Public Knowledge Assistant" : "Offline"}
            </p>
          </div>
        </div>
        <span
          className={`h-2 w-2 rounded-full ${
            isEnabled ? "bg-red-500" : "bg-zinc-600"
          }`}
        />
      </div>

      {/* Chat Messages */}
      <div className="max-h-96 space-y-4 overflow-y-auto p-5">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] px-4 py-3 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "border border-red-600/40 bg-red-600/15 text-white"
                  : "border border-white/10 bg-[#121218] text-zinc-200"
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="inline-flex items-center gap-2 border border-white/10 bg-[#121218] px-4 py-2.5 text-xs text-zinc-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-red-500" />
              <span>Sedang memproses...</span>
            </div>
          </div>
        )}
      </div>

      {notice && (
        <div className="mx-5 mb-3 flex items-center gap-2 border border-red-500/30 bg-red-950/30 px-3 py-2 text-xs text-red-200">
          <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-400" />
          <span>{notice}</span>
        </div>
      )}

      {/* Input Form */}
      <form onSubmit={handleSend} className="border-t border-white/10 p-4">
        {!isEnabled ? (
          <p className="text-center text-xs text-zinc-500">
            DarkLights AI sedang dinonaktifkan oleh admin.
          </p>
        ) : (
          <div className="flex items-center gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={maxMessageLength}
              placeholder="Tanyakan tentang DarkLights, clan, atau aktivitas..."
              aria-label="Pesan untuk DarkLights AI"
              className="flex-1 border border-white/10 bg-[#060608] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-red-600 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-2 bg-red-600 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-red-500 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Kirim</span>
            </button>
          </div>
        )}
        <div className="mt-2 flex items-center justify-between text-[10px] text-zinc-600">
          <span>Hanya menjawab informasi publik DarkLights.</span>
          <span>
            {input.length}/{maxMessageLength}
          </span>
        </div>
      </form>
    </div>
  );
}

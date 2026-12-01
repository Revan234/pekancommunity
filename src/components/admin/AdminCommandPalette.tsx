"use client";

import { useEffect, useState } from "react";
import { Terminal, X, AlertCircle } from "lucide-react";
import type { AdminRole } from "@prisma/client";

export type AdminSection =
  | "overview"
  | "pages"
  | "homepage"
  | "media"
  | "organizations"
  | "members"
  | "activities"
  | "navigation"
  | "ai"
  | "users"
  | "audit"
  | "security";

interface AdminCommandPaletteProps {
  role: AdminRole;
  onNavigate: (section: AdminSection) => void;
  onNewPage: () => void;
  onPreview: () => void;
  onLogout: () => void;
}

const COMMANDS = [
  { cmd: "help", desc: "Tampilkan daftar perintah yang tersedia", minRole: "VIEWER" },
  { cmd: "dashboard", desc: "Buka Overview dashboard", minRole: "VIEWER" },
  { cmd: "pages", desc: "Buka Page Manager", minRole: "VIEWER" },
  { cmd: "pages new", desc: "Mulai membuat halaman baru", minRole: "EDITOR" },
  { cmd: "media", desc: "Buka Media Library", minRole: "VIEWER" },
  { cmd: "organizations", desc: "Buka pengaturan organisasi & clan", minRole: "VIEWER" },
  { cmd: "members", desc: "Buka Member Directory manager", minRole: "VIEWER" },
  { cmd: "activities", desc: "Buka Activity Manager", minRole: "VIEWER" },
  { cmd: "settings", desc: "Buka pengaturan Homepage / Hero", minRole: "VIEWER" },
  { cmd: "audit", desc: "Buka Audit Logs", minRole: "VIEWER" },
  { cmd: "preview", desc: "Buka preview halaman publik", minRole: "VIEWER" },
  { cmd: "logout", desc: "Keluar dari dashboard admin (konfirmasi)", minRole: "VIEWER" },
] as const;

const ROLE_WEIGHT: Record<AdminRole, number> = {
  VIEWER: 1,
  EDITOR: 2,
  SUPER_ADMIN: 3,
};

export function AdminCommandPalette({
  role,
  onNavigate,
  onNewPage,
  onPreview,
  onLogout,
}: AdminCommandPaletteProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        const active = document.activeElement as HTMLElement | null;
        if (
          active &&
          ["input", "textarea", "select"].includes(active.tagName.toLowerCase())
        ) {
          return;
        }
        e.preventDefault();
        setOpen((prev) => !prev);
        setFeedback(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function runCommand(raw: string) {
    const cmd = raw.trim().toLowerCase();
    setFeedback(null);

    const def = COMMANDS.find((c) => c.cmd === cmd);
    if (!def) {
      setFeedback(`Perintah tidak dikenal: "${cmd}". Ketik "help" untuk daftar perintah.`);
      return;
    }

    if (ROLE_WEIGHT[role] < ROLE_WEIGHT[def.minRole as AdminRole]) {
      setFeedback(`Izin tidak cukup (${role}). Perintah "${cmd}" memerlukan ${def.minRole}.`);
      return;
    }

    switch (cmd) {
      case "help":
        setShowHelp(true);
        return;
      case "dashboard":
        onNavigate("overview");
        break;
      case "pages":
        onNavigate("pages");
        break;
      case "pages new":
        onNavigate("pages");
        onNewPage();
        break;
      case "media":
        onNavigate("media");
        break;
      case "organizations":
        onNavigate("organizations");
        break;
      case "members":
        onNavigate("members");
        break;
      case "activities":
        onNavigate("activities");
        break;
      case "settings":
        onNavigate("homepage");
        break;
      case "audit":
        onNavigate("audit");
        break;
      case "preview":
        onPreview();
        break;
      case "logout":
        if (window.confirm("Keluar dari sesi Admin Dashboard?")) {
          onLogout();
        }
        break;
    }

    setInput("");
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setFeedback(null);
        }}
        className="inline-flex items-center gap-2 border border-white/10 bg-[#0A0A0D] px-3 py-1.5 text-xs text-zinc-400 transition hover:border-red-600/50 hover:text-white"
      >
        <Terminal className="h-3.5 w-3.5 text-red-500" />
        <span>Command</span>
        <kbd className="border border-white/10 bg-black px-1.5 py-0.5 font-mono text-[10px] text-zinc-500">
          Ctrl+K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 px-4 pt-24 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Admin Command Palette"
        >
          <div className="w-full max-w-lg border border-white/15 bg-[#0E0E13] shadow-2xl">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runCommand(input);
              }}
              className="flex items-center gap-3 border-b border-white/10 px-4 py-3"
            >
              <Terminal className="h-4 w-4 text-red-500" />
              <input
                type="text"
                autoFocus
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder='Ketik perintah (misal: "pages new", "members", "help")...'
                className="flex-1 bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 text-zinc-400 hover:text-white"
                aria-label="Tutup Command Palette"
              >
                <X className="h-4 w-4" />
              </button>
            </form>

            {feedback && (
              <div className="flex items-center gap-2 border-b border-red-900/40 bg-red-950/30 px-4 py-2.5 text-xs text-red-200">
                <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-400" />
                <span>{feedback}</span>
              </div>
            )}

            <div className="max-h-72 overflow-y-auto p-2">
              <p className="px-2 py-1 font-mono text-[10px] tracking-widest text-zinc-500 uppercase">
                {showHelp ? "Daftar Command Internal" : "Perintah Cepat"}
              </p>
              {COMMANDS.map((c) => (
                <button
                  key={c.cmd}
                  type="button"
                  onClick={() => runCommand(c.cmd)}
                  className="flex w-full items-center justify-between px-3 py-2 text-left text-xs transition hover:bg-white/5"
                >
                  <span className="font-mono font-semibold text-red-400">{c.cmd}</span>
                  <span className="text-zinc-400">{c.desc}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

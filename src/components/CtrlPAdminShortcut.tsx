"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Lock, X, ShieldAlert, Loader2 } from "lucide-react";

interface CtrlPAdminShortcutProps {
  enabled: boolean;
}

export function CtrlPAdminShortcut({ enabled }: CtrlPAdminShortcutProps) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "p") {
        return;
      }

      const active = document.activeElement as HTMLElement | null;
      if (active) {
        const tag = active.tagName.toLowerCase();
        if (
          tag === "input" ||
          tag === "textarea" ||
          tag === "select" ||
          active.isContentEditable
        ) {
          return;
        }
      }

      event.preventDefault();
      event.stopPropagation();

      if (pathname.startsWith("/admin/login")) {
        return;
      }
      if (pathname.startsWith("/admin")) {
        return;
      }

      setError(null);
      setOpen(true);
    };

    window.addEventListener("keydown", handleKeyDown, { capture: true });
    return () => window.removeEventListener("keydown", handleKeyDown, { capture: true });
  }, [enabled, pathname]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login gagal.");
        setLoading(false);
        return;
      }

      setOpen(false);
      setPassword("");
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
    >
      <div className="w-full max-w-md border border-white/10 bg-[#0E0E12] p-6 shadow-2xl">
        <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center border border-red-600/40 bg-red-600/10 text-red-500">
              <Lock className="h-4 w-4" />
            </span>
            <div>
              <h2 id="admin-modal-title" className="text-sm font-semibold tracking-wide text-white">
                ADMIN ACCESS
              </h2>
              <p className="text-xs text-zinc-400">Autentikasi diperlukan untuk masuk ke dashboard</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="p-1.5 text-zinc-400 transition hover:text-white focus:outline-none focus:ring-1 focus:ring-red-500"
            aria-label="Tutup modal login"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-start gap-2 border border-red-500/40 bg-red-950/40 px-3 py-2.5 text-xs text-red-200">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="modal-admin-email" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
              Email Admin
            </label>
            <input
              id="modal-admin-email"
              type="email"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@pekancommunity.local"
              className="w-full border border-white/10 bg-[#060608] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-red-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="modal-admin-password" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
              Password
            </label>
            <input
              id="modal-admin-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full border border-white/10 bg-[#060608] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-red-600 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <a
              href="/admin/login"
              className="text-xs text-zinc-400 underline-offset-4 hover:text-white hover:underline"
            >
              Buka halaman login penuh
            </a>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 bg-red-600 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-red-500 disabled:opacity-50"
            >
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Masuk Admin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, Loader2, ShieldAlert } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Gagal menghubungi server autentikasi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="editorial-grid flex min-h-screen flex-col items-center justify-center bg-[#060608] px-4 text-[#F5F5F7]">
      <div className="w-full max-w-md border border-white/10 bg-[#0D0D12] p-8 shadow-2xl">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-xs font-medium tracking-wider text-zinc-400 uppercase hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Kembali ke PekanCommunity</span>
        </Link>

        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center border border-red-600/50 bg-red-600/15 text-red-500">
            <Lock className="h-4 w-4" />
          </span>
          <div>
            <h1 className="text-lg font-bold tracking-wide text-white uppercase">
              PekanCommunity Admin
            </h1>
            <p className="text-xs text-zinc-400">
              Masuk untuk mengelola halaman, organisasi, dan media
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-start gap-2 border border-red-500/40 bg-red-950/40 px-3.5 py-3 text-xs text-red-200">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400"
            >
              Email Admin
            </label>
            <input
              id="admin-email"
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
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full border border-white/10 bg-[#060608] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-red-600 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex w-full items-center justify-center gap-2 bg-red-600 px-5 py-3 text-xs font-semibold uppercase tracking-widest text-white transition hover:bg-red-500 disabled:opacity-50"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>Masuk ke Dashboard</span>
          </button>
        </form>
      </div>
    </div>
  );
}

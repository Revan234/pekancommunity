"use client";

import { useMemo, useState } from "react";
import { Search, User } from "lucide-react";

export interface DirectoryClan {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string | null;
  accentColor: string;
}

export interface DirectoryMember {
  id: string;
  displayName: string;
  roleTitle: string;
  bio?: string | null;
  avatarUrl?: string | null;
  clan?: DirectoryClan | null;
}

interface MemberDirectoryProps {
  members: DirectoryMember[];
  hasClans: boolean;
  clans: DirectoryClan[];
  accentVariant?: "crimson" | "charcoal";
}

export function MemberDirectory({
  members,
  hasClans,
  clans,
  accentVariant = "crimson",
}: MemberDirectoryProps) {
  const [query, setQuery] = useState("");
  const [selectedClan, setSelectedClan] = useState<string>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((m) => {
      if (hasClans && selectedClan !== "all") {
        if (selectedClan === "unassigned" && m.clan) return false;
        if (selectedClan !== "unassigned" && m.clan?.slug !== selectedClan) return false;
      }
      if (!q) return true;
      return (
        m.displayName.toLowerCase().includes(q) ||
        m.roleTitle.toLowerCase().includes(q) ||
        (m.bio ?? "").toLowerCase().includes(q)
      );
    });
  }, [members, query, hasClans, selectedClan]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama atau peran anggota..."
            aria-label="Cari anggota"
            className="w-full border border-white/10 bg-[#0A0A0D] py-2.5 pl-10 pr-4 text-sm text-white placeholder-zinc-500 focus:border-red-600 focus:outline-none"
          />
        </div>

        {hasClans && clans.length > 0 && (
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter Clan">
            <button
              type="button"
              onClick={() => setSelectedClan("all")}
              className={`border px-3 py-1.5 text-xs font-medium uppercase tracking-wider transition ${
                selectedClan === "all"
                  ? "border-red-600 bg-red-600 text-white"
                  : "border-white/10 bg-black/40 text-zinc-400 hover:text-white"
              }`}
            >
              Semua ({members.length})
            </button>
            {clans.map((clan) => (
              <button
                key={clan.id}
                type="button"
                onClick={() => setSelectedClan(clan.slug)}
                className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium uppercase tracking-wider transition ${
                  selectedClan === clan.slug
                    ? "border-red-600 bg-red-600/20 text-white"
                    : "border-white/10 bg-black/40 text-zinc-400 hover:text-white"
                }`}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: clan.accentColor }}
                />
                {clan.name}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSelectedClan("unassigned")}
              className={`border px-3 py-1.5 text-xs font-medium uppercase tracking-wider transition ${
                selectedClan === "unassigned"
                  ? "border-zinc-500 bg-zinc-800 text-white"
                  : "border-white/10 bg-black/40 text-zinc-500 hover:text-white"
              }`}
            >
              Unassigned
            </button>
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="border border-dashed border-white/15 bg-[#0A0A0D] p-12 text-center">
          <p className="text-sm text-zinc-400">
            {members.length === 0
              ? "Belum ada anggota yang ditampilkan."
              : "Tidak ada anggota yang cocok dengan pencarian."}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((member) => (
            <article
              key={member.id}
              className={`flex flex-col justify-between border p-6 transition ${
                accentVariant === "crimson"
                  ? "border-white/10 bg-[#0D0D11] hover:border-red-600/50"
                  : "border-white/10 bg-[#101014] hover:border-zinc-500/50"
              }`}
            >
              <div>
                <div className="flex items-start gap-4">
                  <div className="h-14 w-14 shrink-0 overflow-hidden border border-white/15 bg-zinc-900">
                    {member.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={member.avatarUrl}
                        alt={member.displayName}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-zinc-600">
                        <User className="h-6 w-6" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-base font-bold text-white">
                      {member.displayName}
                    </h3>
                    <p
                      className={`mt-0.5 text-xs font-medium uppercase tracking-wider ${
                        accentVariant === "crimson" ? "text-red-400" : "text-zinc-400"
                      }`}
                    >
                      {member.roleTitle}
                    </p>
                  </div>
                </div>

                {member.bio && (
                  <p className="mt-4 text-sm leading-relaxed text-zinc-400">
                    {member.bio}
                  </p>
                )}
              </div>

              {hasClans && (
                <div className="mt-5 border-t border-white/10 pt-3.5">
                  {member.clan ? (
                    <span className="inline-flex items-center gap-2 border border-white/10 bg-black/50 px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-zinc-200">
                      {member.clan.logoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={member.clan.logoUrl}
                          alt={member.clan.name}
                          className="h-3.5 w-3.5 object-contain"
                        />
                      ) : (
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: member.clan.accentColor }}
                        />
                      )}
                      {member.clan.name}
                    </span>
                  ) : (
                    <span className="inline-flex items-center border border-white/5 bg-black/30 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                      Unassigned
                    </span>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, ArrowUpRight } from "lucide-react";

export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
  isExternal?: boolean;
}

interface PublicHeaderProps {
  siteName: string;
  logoUrl?: string | null;
  navItems: NavLinkItem[];
  ctaLabel: string;
  ctaHref: string;
}

export function PublicHeader({
  siteName,
  logoUrl,
  navItems,
  ctaLabel,
  ctaHref,
}: PublicHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#060608]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3 focus:outline-none focus:ring-1 focus:ring-red-600"
        >
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt={`${siteName} logo`}
              className="h-8 w-8 object-contain"
            />
          ) : (
            <span className="flex h-8 w-8 items-center justify-center border border-red-600/60 bg-red-600/15 text-xs font-extrabold tracking-tighter text-red-500 transition group-hover:bg-red-600 group-hover:text-white">
              PC
            </span>
          )}
          <div className="flex flex-col">
            <span className="text-sm font-bold tracking-wider text-white uppercase">
              {siteName}
            </span>
            <span className="hidden text-[10px] tracking-[0.22em] text-zinc-500 uppercase sm:block">
              Community Network
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Navigasi Utama">
          {navItems.map((item) =>
            item.isExternal ? (
              <a
                key={item.id}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium tracking-wider text-zinc-400 uppercase transition hover:text-white"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.id}
                href={item.href}
                className="text-xs font-medium tracking-wider text-zinc-400 uppercase transition hover:text-white"
              >
                {item.label}
              </Link>
            )
          )}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href={ctaHref}
            className="hidden items-center gap-1.5 bg-red-600 px-4 py-2 text-xs font-semibold tracking-wider text-white uppercase transition hover:bg-red-500 sm:inline-flex"
          >
            <span>{ctaLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center border border-white/10 p-2 text-zinc-300 transition hover:border-red-600/60 hover:text-white md:hidden"
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0A0A0E] px-4 py-4 md:hidden">
          <nav className="flex flex-col space-y-2" aria-label="Navigasi Mobile">
            {navItems.map((item) =>
              item.isExternal ? (
                <a
                  key={item.id}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="border-b border-white/5 py-2.5 text-sm font-medium text-zinc-300 transition hover:text-white"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="border-b border-white/5 py-2.5 text-sm font-medium text-zinc-300 transition hover:text-white"
                >
                  {item.label}
                </Link>
              )
            )}
            <Link
              href={ctaHref}
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 bg-red-600 px-4 py-2.5 text-xs font-semibold tracking-wider text-white uppercase"
            >
              <span>{ctaLabel}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

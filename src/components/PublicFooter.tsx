import Link from "next/link";
import type { NavLinkItem } from "@/components/PublicHeader";

interface PublicFooterProps {
  siteName: string;
  tagline: string;
  footerText: string;
  footerLinks: NavLinkItem[];
}

export function PublicFooter({
  siteName,
  tagline,
  footerText,
  footerLinks,
}: PublicFooterProps) {
  return (
    <footer className="border-t border-white/10 bg-[#050507]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 bg-red-600" />
              <span className="text-sm font-bold tracking-widest text-white uppercase">
                {siteName}
              </span>
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-zinc-400">
              {tagline}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-[0.2em] text-zinc-500 uppercase">
              Organisasi
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-zinc-400">
              <li>
                <Link href="/organizations/darklights" className="transition hover:text-white">
                  DarkLights — The Yakuzami Organizations
                </Link>
              </li>
              <li>
                <Link href="/organizations/brother-till-death" className="transition hover:text-white">
                  Brother Till Death
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-[0.2em] text-zinc-500 uppercase">
              Navigasi
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-zinc-400">
              <li>
                <Link href="/" className="transition hover:text-white">
                  Beranda
                </Link>
              </li>
              {footerLinks.map((link) => (
                <li key={link.id}>
                  <Link href={link.href} className="transition hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/admin/login" className="text-zinc-500 transition hover:text-red-400">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>{footerText}</p>
          <p className="font-mono text-[11px] text-zinc-600">
            Tekan Ctrl + P untuk akses cepat admin
          </p>
        </div>
      </div>
    </footer>
  );
}

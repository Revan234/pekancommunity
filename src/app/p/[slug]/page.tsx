import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PublishStatus } from "@prisma/client";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { getCurrentAdminSession } from "@/lib/auth";
import { getPublicNavigation, getSiteSettings } from "@/lib/public-data";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { PageBlockRenderer, type PageBlock } from "@/components/PageBlockRenderer";

export const dynamic = "force-dynamic";

export default async function DynamicPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { slug } = await params;
  const { preview } = await searchParams;

  if (!isDatabaseConfigured()) notFound();

  const [settings, nav, page] = await Promise.all([
    getSiteSettings(),
    getPublicNavigation(),
    prisma.page.findUnique({ where: { slug } }),
  ]);

  if (!page) notFound();

  if (page.status !== PublishStatus.PUBLISHED) {
    if (preview === "1") {
      const admin = await getCurrentAdminSession();
      if (!admin) notFound();
    } else {
      notFound();
    }
  }

  const blocks = Array.isArray(page.blocks) ? (page.blocks as unknown as PageBlock[]) : [];

  return (
    <div className="flex min-h-screen flex-col bg-[#060608] text-[#F5F5F7]">
      <PublicHeader
        siteName={settings.siteName}
        logoUrl={settings.logoUrl}
        navItems={nav.header}
        ctaLabel={settings.headerCtaLabel}
        ctaHref={settings.headerCtaHref}
      />

      <main className="flex-1">
        {page.status !== PublishStatus.PUBLISHED && (
          <div className="border-b border-red-600/40 bg-red-950/40 px-4 py-2 text-center font-mono text-xs text-red-200">
            MODE PREVIEW ADMIN — Halaman ini berstatus {page.status} dan belum terlihat oleh publik.
          </div>
        )}

        <section className="border-b border-white/10 bg-[#08080C] py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <Link
              href="/"
              className="mb-6 inline-flex items-center gap-2 text-xs font-medium tracking-wider text-zinc-400 uppercase hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali ke Beranda</span>
            </Link>
            <p className="font-mono text-xs tracking-[0.22em] text-red-500 uppercase">
              {page.layout}
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              {page.title}
            </h1>
            {page.description && (
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-400">
                {page.description}
              </p>
            )}
          </div>
        </section>

        <section className="py-14">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <PageBlockRenderer blocks={blocks} customHtml={page.customHtml} />
          </div>
        </section>
      </main>

      <PublicFooter
        siteName={settings.siteName}
        tagline={settings.tagline}
        footerText={settings.footerText}
        footerLinks={nav.footer}
      />
    </div>
  );
}

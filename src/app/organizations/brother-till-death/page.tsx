import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Users } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { MemberDirectory } from "@/components/MemberDirectory";
import {
  getOrganizationPageData,
  getPublicNavigation,
  getSiteSettings,
} from "@/lib/public-data";

export const dynamic = "force-dynamic";

export default async function BrotherTillDeathPage() {
  const [settings, nav, data] = await Promise.all([
    getSiteSettings(),
    getPublicNavigation(),
    getOrganizationPageData("brother-till-death"),
  ]);

  if (!data) notFound();

  const { organization, members, activities } = data;
  const galleryImages = activities.flatMap((a) => a.images ?? []);

  return (
    <div className="flex min-h-screen flex-col bg-[#08080A] text-[#E4E4E7]">
      <PublicHeader
        siteName={settings.siteName}
        logoUrl={settings.logoUrl}
        navItems={nav.header}
        ctaLabel={settings.headerCtaLabel}
        ctaHref={settings.headerCtaHref}
      />

      <main className="flex-1">
        {/* BROTHER TILL DEATH HERO — Charcoal, Minimal, Subtle Abstract Dark Red Texture */}
        <section className="relative overflow-hidden border-b border-white/10 bg-[#0A0A0D]">
          {organization.heroMediaUrl ? (
            organization.heroMediaType === "video" ? (
              <video
                autoPlay
                muted
                loop
                playsInline
                className="absolute inset-0 h-full w-full object-cover opacity-35 grayscale"
              >
                <source src={organization.heroMediaUrl} />
              </video>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={organization.heroMediaUrl}
                alt={organization.displayTitle}
                className="absolute inset-0 h-full w-full object-cover opacity-30 grayscale"
              />
            )
          ) : (
            <div
              className="pointer-events-none absolute inset-0 opacity-70"
              style={{
                backgroundImage:
                  "radial-gradient(ellipse at 20% 25%, rgba(127, 29, 29, 0.22) 0%, transparent 45%), radial-gradient(ellipse at 82% 70%, rgba(153, 27, 27, 0.14) 0%, transparent 42%)",
              }}
            />
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-[#08080A] via-[#08080A]/80 to-[#08080A]/50" />

          <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
            <Link
              href="/"
              className="mb-8 inline-flex items-center gap-2 text-xs font-medium tracking-wider text-zinc-400 uppercase transition hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali ke PekanCommunity</span>
            </Link>

            <div className="max-w-3xl">
              <div className="mb-5 flex items-center gap-4">
                {organization.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={organization.logoUrl}
                    alt={organization.name}
                    className="h-16 w-16 border border-white/15 bg-black/70 object-contain p-2"
                  />
                ) : (
                  <span className="flex h-16 w-16 items-center justify-center border border-white/20 bg-zinc-900 text-lg font-extrabold tracking-widest text-zinc-200">
                    BTD
                  </span>
                )}
                <div>
                  <span className="font-mono text-[11px] tracking-[0.25em] text-zinc-400 uppercase">
                    Official Alliance
                  </span>
                  <p className="text-sm font-semibold text-zinc-300">{organization.name}</p>
                </div>
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                {organization.displayTitle}
              </h1>
              <p className="mt-4 text-lg font-medium text-zinc-300">
                {organization.subtitle}
              </p>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                {organization.description}
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#family"
                  className="inline-flex items-center gap-2 border border-white/25 bg-white/10 px-5 py-3 text-xs font-semibold tracking-widest text-white uppercase transition hover:bg-white/15"
                >
                  <Users className="h-3.5 w-3.5" />
                  Anggota Aliansi
                </a>
                <a
                  href="#activities"
                  className="inline-flex items-center gap-2 border border-white/15 bg-transparent px-5 py-3 text-xs font-semibold tracking-widest text-zinc-300 uppercase transition hover:border-red-800/60 hover:text-white"
                >
                  <Calendar className="h-3.5 w-3.5" />
                  Aktivitas
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* FAMILY / MEMBER DIRECTORY — NO CLAN BADGES */}
        <section id="family" className="border-b border-white/10 py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10">
              <p className="font-mono text-xs tracking-[0.22em] text-zinc-500 uppercase">
                BROTHERHOOD DIRECTORY
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Anggota Brother Till Death
              </h2>
            </div>

            <MemberDirectory
              members={members}
              hasClans={false}
              clans={[]}
              accentVariant="charcoal"
            />
          </div>
        </section>

        {/* ACTIVITY SHOWCASE */}
        <section id="activities" className="border-b border-white/10 bg-[#0B0B0E] py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10">
              <p className="font-mono text-xs tracking-[0.22em] text-zinc-500 uppercase">
                ALLIANCE CHRONICLES
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Aktivitas & Dokumentasi
              </h2>
            </div>

            {activities.length === 0 ? (
              <div className="border border-dashed border-white/15 bg-[#0A0A0D] p-12 text-center">
                <p className="text-sm text-zinc-400">Belum ada aktivitas yang dipublikasikan.</p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {activities.map((act) => (
                  <article
                    key={act.id}
                    className="flex flex-col overflow-hidden border border-white/10 bg-[#101014]"
                  >
                    <div className="relative aspect-[16/9] w-full bg-zinc-900">
                      {act.coverUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={act.coverUrl}
                          alt={act.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="editorial-grid flex h-full w-full items-center justify-center">
                          <span className="font-mono text-[11px] tracking-widest text-zinc-600 uppercase">
                            Brother Till Death
                          </span>
                        </div>
                      )}
                      <span className="absolute left-3 top-3 border border-white/15 bg-black/80 px-2.5 py-1 font-mono text-[10px] tracking-wider text-zinc-300 uppercase">
                        {act.category}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <time className="text-xs text-zinc-500">
                        {new Date(act.eventDate).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </time>
                      <h3 className="mt-2 text-lg font-semibold text-white">{act.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-zinc-400">{act.summary}</p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* OPTIONAL GALLERY */}
        {galleryImages.length > 0 && (
          <section className="py-16 lg:py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <h2 className="mb-8 text-2xl font-bold tracking-tight text-white">
                Galeri Aliansi
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {galleryImages.map((img) => (
                  <div
                    key={img.id}
                    className="aspect-[4/3] overflow-hidden border border-white/10 bg-zinc-900"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.imageUrl}
                      alt={img.caption || "Galeri Brother Till Death"}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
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

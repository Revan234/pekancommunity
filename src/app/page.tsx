import Link from "next/link";
import { ArrowRight, Calendar, Shield, Users, Sparkles } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { IntroSplash } from "@/components/IntroSplash";
import { Reveal } from "@/components/Reveal";
import { getPublicDashboardData } from "@/lib/public-data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { settings, nav, organizations, activities, dashboardPages } =
    await getPublicDashboardData();

  return (
    <div className="flex min-h-screen flex-col bg-[#060608] text-[#F5F5F7]">
      <IntroSplash siteName={settings.siteName} />
      <PublicHeader
        siteName={settings.siteName}
        logoUrl={settings.logoUrl}
        navItems={nav.header}
        ctaLabel={settings.headerCtaLabel}
        ctaHref={settings.headerCtaHref}
      />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative flex min-h-[84vh] items-end overflow-hidden border-b border-white/10">
          {/* Background Video or Poster Fallback */}
          {settings.heroVideoUrl ? (
            <video
              autoPlay
              muted
              loop
              playsInline
              poster={settings.heroPosterUrl ?? undefined}
              className="absolute inset-0 h-full w-full object-cover opacity-55"
            >
              <source src={settings.heroVideoUrl} />
            </video>
          ) : settings.heroPosterUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={settings.heroPosterUrl}
              alt={`${settings.siteName} Hero`}
              className="absolute inset-0 h-full w-full object-cover opacity-45"
            />
          ) : (
            <div className="editorial-grid absolute inset-0 bg-[radial-gradient(circle_at_70%_25%,rgba(220,38,38,0.16),transparent_55%)]" />
          )}

          {/* Dark Cinematic Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#060608] via-[#060608]/75 to-[#060608]/40" />

          <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8 lg:pb-24">
            <div className="max-w-3xl">
              <div className="animate-hero-1 mb-6 inline-flex items-center gap-2.5 border border-white/10 bg-black/50 px-3.5 py-1.5 backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
                <span className="font-mono text-[11px] tracking-[0.22em] text-zinc-300 uppercase">
                  {settings.heroLabel}
                </span>
              </div>

              <h1 className="animate-hero-2 text-4xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl lg:leading-[1.04]">
                {settings.heroHeadline}
              </h1>

              <p className="animate-hero-3 mt-6 max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg">
                {settings.heroDescription}
              </p>

              <div className="animate-hero-4 mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href={settings.primaryCtaHref}
                  className="inline-flex items-center gap-2.5 bg-red-600 px-6 py-3.5 text-xs font-semibold tracking-widest text-white uppercase transition hover:bg-red-500"
                >
                  <span>{settings.primaryCtaLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href={settings.secondaryCtaHref}
                  className="inline-flex items-center gap-2 border border-white/20 bg-white/5 px-6 py-3.5 text-xs font-semibold tracking-widest text-white uppercase backdrop-blur-sm transition hover:border-white/40 hover:bg-white/10"
                >
                  {settings.secondaryCtaLabel}
                </Link>
              </div>
            </div>

            {/* Organization Identity Strip & Subtle Section Indicator */}
            <div className="mt-14 flex flex-col justify-between gap-6 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-6">
                {organizations.map((org) => (
                  <Link
                    key={org.id}
                    href={`/organizations/${org.slug}`}
                    className="group flex items-center gap-2.5 text-xs font-medium tracking-wider text-zinc-400 uppercase transition hover:text-white"
                  >
                    {org.logoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={org.logoUrl}
                        alt={org.name}
                        className="h-5 w-5 object-contain opacity-80 group-hover:opacity-100"
                      />
                    ) : (
                      <span className="h-2 w-2 border border-red-600 bg-red-600/30 transition group-hover:bg-red-600" />
                    )}
                    <span>{org.name}</span>
                  </Link>
                ))}
              </div>

              <div className="flex items-center gap-2 text-[11px] font-mono tracking-widest text-zinc-500 uppercase">
                <span className="h-1 w-6 bg-red-600" />
                <span className="h-1 w-2 bg-white/20" />
                <span className="h-1 w-2 bg-white/20" />
                <span className="ml-2">01 / INTRO</span>
              </div>
            </div>
          </div>
        </section>

        {/* ABOUT / COMMUNITY SUMMARY */}
        <section id="about" className="border-b border-white/10 py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-5">
                <p className="font-mono text-xs tracking-[0.22em] text-red-500 uppercase">
                  02 / IDENTITAS JARINGAN
                </p>
                <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  {settings.aboutTitle}
                </h2>
              </div>
              <div className="lg:col-span-7">
                <p className="text-base leading-relaxed text-zinc-300 sm:text-lg">
                  {settings.aboutDescription}
                </p>
                <div className="mt-8 grid grid-cols-2 gap-6 border-t border-white/10 pt-8 sm:grid-cols-3">
                  <div>
                    <div className="text-2xl font-bold text-white">{organizations.length}</div>
                    <div className="mt-1 text-xs tracking-wider text-zinc-500 uppercase">
                      Organisasi Aktif
                    </div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-white">3</div>
                    <div className="mt-1 text-xs tracking-wider text-zinc-500 uppercase">
                      Pilar Clan DarkLights
                    </div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-red-500">PKU</div>
                    <div className="mt-1 text-xs tracking-wider text-zinc-500 uppercase">
                      Pekanbaru, Indonesia
                    </div>
                  </div>
                </div>
              </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ORGANIZATIONS DIRECTORY */}
        <section id="organizations" className="border-b border-white/10 bg-[#09090C] py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="font-mono text-xs tracking-[0.22em] text-red-500 uppercase">
                    03 / ORGANISASI & ALIANSI
                  </p>
                  <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                    Entitas dalam Jaringan
                  </h2>
                </div>
                <p className="max-w-md text-sm text-zinc-400">
                  Pilih organisasi untuk menjelajahi struktur, anggota, aktivitas terbaru, dan asisten komunitas.
                </p>
              </div>
            </Reveal>

            <Reveal delayMs={100}>
              <div className="grid gap-6 lg:grid-cols-2">
              {organizations.map((org) => {
                const isDarkLights = org.slug === "darklights";
                return (
                  <article
                    key={org.id}
                    className={`group relative flex flex-col justify-between border p-8 transition ${
                      isDarkLights
                        ? "border-red-900/40 bg-[#0E0E12] hover:border-red-600/70"
                        : "border-white/10 bg-[#0E0E12] hover:border-white/30"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          {org.logoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={org.logoUrl}
                              alt={org.name}
                              className="h-12 w-12 border border-white/10 bg-black object-contain p-1.5"
                            />
                          ) : (
                            <span
                              className={`flex h-12 w-12 items-center justify-center border text-sm font-bold tracking-wider uppercase ${
                                isDarkLights
                                  ? "border-red-600/50 bg-red-600/10 text-red-500"
                                  : "border-white/20 bg-white/5 text-zinc-300"
                              }`}
                            >
                              {org.name.slice(0, 2)}
                            </span>
                          )}
                          <div>
                            <span className="font-mono text-[11px] tracking-[0.2em] text-zinc-500 uppercase">
                              {isDarkLights ? "Main Organization" : "Alliance"}
                            </span>
                            <h3 className="text-xl font-bold tracking-tight text-white">
                              {org.name}
                            </h3>
                          </div>
                        </div>

                        {isDarkLights && (
                          <span className="inline-flex items-center gap-1 border border-red-600/30 bg-red-600/10 px-2.5 py-1 font-mono text-[10px] tracking-wider text-red-400 uppercase">
                            <Sparkles className="h-3 w-3" /> AI Ready
                          </span>
                        )}
                      </div>

                      <p className="mt-5 text-sm font-medium text-zinc-200">{org.displayTitle}</p>
                      <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                        {org.description}
                      </p>

                      {org.hasClans && org.clans && org.clans.length > 0 && (
                        <div className="mt-5 flex flex-wrap gap-2">
                          {org.clans.map((clan) => (
                            <span
                              key={clan.id}
                              className="inline-flex items-center gap-1.5 border border-white/10 bg-black/50 px-2.5 py-1 text-xs text-zinc-300"
                            >
                              <span
                                className="h-1.5 w-1.5 rounded-full"
                                style={{ backgroundColor: clan.accentColor }}
                              />
                              {clan.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5">
                      <div className="flex items-center gap-4 text-xs text-zinc-500">
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5" />
                          Direktori Anggota
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Shield className="h-3.5 w-3.5" />
                          {org.hasClans ? "3 Clan Badges" : "Solid Alliance"}
                        </span>
                      </div>
                      <Link
                        href={`/organizations/${org.slug}`}
                        className={`inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase transition ${
                          isDarkLights
                            ? "text-red-500 hover:text-red-400"
                            : "text-white hover:text-zinc-300"
                        }`}
                      >
                        <span>Buka Halaman</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </article>
                );
              })}
              </div>
            </Reveal>

            {/* Dynamic Published Dashboard Pages */}
            {dashboardPages.length > 0 && (
              <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {dashboardPages.map((page) => (
                  <Link
                    key={page.id}
                    href={`/p/${page.slug}`}
                    className="group flex flex-col justify-between border border-white/10 bg-[#0E0E12] p-5 transition hover:border-red-600/50"
                  >
                    <div>
                      <span className="font-mono text-[10px] tracking-[0.2em] text-red-500 uppercase">
                        {page.layout}
                      </span>
                      <h4 className="mt-1.5 text-base font-semibold text-white group-hover:text-red-400">
                        {page.title}
                      </h4>
                      {page.description && (
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                          {page.description}
                        </p>
                      )}
                    </div>
                    <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-zinc-300">
                      <span>{page.buttonLabel || "Buka Halaman"}</span>
                      <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* LATEST ACTIVITIES */}
        <section id="activities" className="py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs tracking-[0.22em] text-red-500 uppercase">
                  04 / AKTIVITAS TERBARU
                </p>
                <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  Sorotan Kegiatan
                </h2>
              </div>
            </div>

            {activities.length === 0 ? (
              <div className="border border-dashed border-white/15 bg-[#0A0A0E] p-12 text-center">
                <p className="text-sm text-zinc-400">
                  Belum ada aktivitas yang dipublikasikan. Admin dapat menambahkan aktivitas melalui Admin Dashboard.
                </p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {activities.map((act) => (
                  <article
                    key={act.id}
                    className="flex flex-col overflow-hidden border border-white/10 bg-[#0E0E12] transition hover:border-red-600/40"
                  >
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-900">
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
                            {act.organization.name}
                          </span>
                        </div>
                      )}
                      <span className="absolute left-3 top-3 border border-white/15 bg-black/75 px-2.5 py-1 font-mono text-[10px] tracking-wider text-zinc-200 uppercase backdrop-blur-sm">
                        {act.category}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-zinc-500">
                          <Calendar className="h-3.5 w-3.5 text-red-500" />
                          <time dateTime={new Date(act.eventDate).toISOString()}>
                            {new Date(act.eventDate).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </time>
                          <span>•</span>
                          <span className="text-zinc-400">{act.organization.name}</span>
                        </div>
                        <h3 className="mt-3 text-lg font-semibold text-white">{act.title}</h3>
                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-400">
                          {act.summary}
                        </p>
                      </div>

                      <div className="mt-5 border-t border-white/10 pt-4">
                        <Link
                          href={`/organizations/${act.organization.slug}#activities`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-red-500 uppercase hover:text-red-400"
                        >
                          <span>Lihat di {act.organization.name}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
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

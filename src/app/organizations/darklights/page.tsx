import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Shield, Sparkles, Users } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { MemberDirectory } from "@/components/MemberDirectory";
import { DarkLightsAiChat } from "@/components/DarkLightsAiChat";
import {
  getOrganizationPageData,
  getPublicNavigation,
  getSiteSettings,
} from "@/lib/public-data";

export const dynamic = "force-dynamic";

export default async function DarkLightsPage() {
  const [settings, nav, data] = await Promise.all([
    getSiteSettings(),
    getPublicNavigation(),
    getOrganizationPageData("darklights"),
  ]);

  if (!data) notFound();

  const { organization, clans, members, activities, aiSettings } = data;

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
        {/* DARKLIGHTS HERO */}
        <section className="relative overflow-hidden border-b border-red-900/40 bg-[#07070A]">
          {organization.heroMediaUrl ? (
            organization.heroMediaType === "video" ? (
              <video
                autoPlay
                muted
                loop
                playsInline
                className="absolute inset-0 h-full w-full object-cover opacity-40"
              >
                <source src={organization.heroMediaUrl} />
              </video>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={organization.heroMediaUrl}
                alt={organization.displayTitle}
                className="absolute inset-0 h-full w-full object-cover opacity-35"
              />
            )
          ) : (
            <div className="editorial-grid absolute inset-0 bg-[radial-gradient(circle_at_75%_20%,rgba(220,38,38,0.22),transparent_55%)]" />
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-[#060608] via-[#060608]/80 to-[#060608]/50" />

          <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
            <Link
              href="/"
              className="mb-8 inline-flex items-center gap-2 text-xs font-medium tracking-wider text-zinc-400 uppercase transition hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali ke PekanCommunity</span>
            </Link>

            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-3xl">
                <div className="mb-5 flex items-center gap-4">
                  {organization.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={organization.logoUrl}
                      alt={organization.name}
                      className="h-16 w-16 border border-red-600/40 bg-black/70 object-contain p-2"
                    />
                  ) : (
                    <span className="flex h-16 w-16 items-center justify-center border border-red-600/60 bg-red-600/15 text-lg font-extrabold tracking-widest text-red-500">
                      DL
                    </span>
                  )}
                  <div>
                    <span className="font-mono text-[11px] tracking-[0.25em] text-red-500 uppercase">
                      DarkLights Division
                    </span>
                    <p className="text-sm font-semibold text-zinc-300">{organization.name}</p>
                  </div>
                </div>

                <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                  {organization.displayTitle}
                </h1>
                <p className="mt-4 text-lg font-medium text-red-400/90">
                  {organization.subtitle}
                </p>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">
                  {organization.description}
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <a
                    href="#family"
                    className="inline-flex items-center gap-2 bg-red-600 px-5 py-3 text-xs font-semibold tracking-widest text-white uppercase transition hover:bg-red-500"
                  >
                    <Users className="h-3.5 w-3.5" />
                    Our Family
                  </a>
                  <a
                    href="#activities"
                    className="inline-flex items-center gap-2 border border-white/20 bg-white/5 px-5 py-3 text-xs font-semibold tracking-widest text-white uppercase transition hover:border-white/40"
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    Activities
                  </a>
                  <a
                    href="#ai-assistant"
                    className="inline-flex items-center gap-2 border border-red-600/40 bg-red-600/10 px-5 py-3 text-xs font-semibold tracking-widest text-red-300 uppercase transition hover:bg-red-600/20"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    AI Assistant
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* THREE CLAN BADGES */}
        <section className="border-b border-white/10 bg-[#09090D] py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10">
              <p className="font-mono text-xs tracking-[0.22em] text-red-500 uppercase">
                TIGA PILAR ORGANISASI
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Clan Badges — The Yakuzami
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {clans.map((clan) => (
                <div
                  key={clan.id}
                  className="border border-white/10 bg-[#0E0E13] p-6 transition hover:border-red-600/50"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center border bg-black/70"
                      style={{ borderColor: `${clan.accentColor}66` }}
                    >
                      {clan.logoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={clan.logoUrl}
                          alt={clan.name}
                          className="h-9 w-9 object-contain"
                        />
                      ) : (
                        <Shield className="h-5 w-5" style={{ color: clan.accentColor }} />
                      )}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">{clan.name}</h3>
                      <span className="font-mono text-[10px] tracking-widest text-zinc-500 uppercase">
                        Active Clan Badge
                      </span>
                    </div>
                  </div>
                  {clan.description && (
                    <p className="mt-4 text-sm leading-relaxed text-zinc-400">
                      {clan.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* OUR FAMILY / MEMBER DIRECTORY */}
        <section id="family" className="border-b border-white/10 py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10">
              <p className="font-mono text-xs tracking-[0.22em] text-red-500 uppercase">
                OUR FAMILY
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Direktori Anggota DarkLights
              </h2>
            </div>

            <MemberDirectory
              members={members}
              hasClans={true}
              clans={clans}
              accentVariant="crimson"
            />
          </div>
        </section>

        {/* ACTIVITIES SHOWCASE */}
        <section id="activities" className="border-b border-white/10 bg-[#09090D] py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10">
              <p className="font-mono text-xs tracking-[0.22em] text-red-500 uppercase">
                ACTIVITIES
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Arsip & Aktivitas DarkLights
              </h2>
            </div>

            {activities.length === 0 ? (
              <div className="border border-dashed border-white/15 bg-[#0A0A0E] p-12 text-center">
                <p className="text-sm text-zinc-400">Belum ada aktivitas yang dipublikasikan.</p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {activities.map((act) => (
                  <article
                    key={act.id}
                    className="flex flex-col overflow-hidden border border-white/10 bg-[#0E0E13]"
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
                            DarkLights
                          </span>
                        </div>
                      )}
                      <span className="absolute left-3 top-3 border border-red-600/40 bg-black/80 px-2.5 py-1 font-mono text-[10px] tracking-wider text-red-400 uppercase">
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

        {/* DARKLIGHTS AI ASSISTANT */}
        <section id="ai-assistant" className="py-16 lg:py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 text-center">
              <p className="font-mono text-xs tracking-[0.22em] text-red-500 uppercase">
                AI ASSISTANT
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {aiSettings?.botName || "DarkLights AI"}
              </h2>
              <p className="mt-2 text-sm text-zinc-400">
                Asisten interaktif untuk informasi publik, sejarah, clan, dan aktivitas DarkLights.
              </p>
            </div>

            <DarkLightsAiChat
              botName={aiSettings?.botName || "DarkLights AI"}
              avatarUrl={aiSettings?.avatarUrl}
              welcomeMessage={
                aiSettings?.welcomeMessage ||
                "Selamat datang di DarkLights AI. Tanyakan seputar sejarah, clan, dan aktivitas publik The Yakuzami Organizations."
              }
              isEnabled={aiSettings?.isEnabled ?? true}
              maxMessageLength={aiSettings?.maxMessageLength ?? 500}
            />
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

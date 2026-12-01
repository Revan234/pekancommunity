import { PublishStatus } from "@prisma/client";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";

export const DEFAULT_SITE_SETTINGS = {
  id: "default",
  siteName: "PekanCommunity",
  tagline: "Satu komunitas. Banyak cerita.",
  heroLabel: "PEKANBARU, INDONESIA — COMMUNITY NETWORK",
  heroHeadline: "Satu komunitas. Banyak cerita.",
  heroDescription:
    "Pusat jaringan komunitas, organisasi, dan aliansi kreatif di Pekanbaru. Dibangun dengan disiplin, solidaritas, dan identitas yang kuat.",
  heroVideoUrl: null as string | null,
  heroPosterUrl: null as string | null,
  logoUrl: null as string | null,
  primaryCtaLabel: "Jelajahi Organisasi",
  primaryCtaHref: "#organizations",
  secondaryCtaLabel: "Lihat Komunitas",
  secondaryCtaHref: "#activities",
  headerCtaLabel: "Jelajahi",
  headerCtaHref: "#organizations",
  aboutTitle: "Tentang PekanCommunity",
  aboutDescription:
    "PekanCommunity adalah rumah bersama bagi organisasi, aliansi, dan kolektif di Pekanbaru. Setiap entitas membawa karakter, sejarah, dan karya tersendiri dalam satu ekosistem yang terkurasi.",
  footerText: "© 2026 PekanCommunity — Pekanbaru, Indonesia.",
  ctrlPEnabled: true,
  sessionTtlHours: 12,
};

export const DEFAULT_ORGANIZATIONS = [
  {
    id: "default-darklights",
    slug: "darklights",
    name: "DarkLights",
    displayTitle: "THE YAKUZAMI ORGANIZATIONS",
    subtitle: "Kehormatan, ketertiban, dan persaudaraan dalam bayangan.",
    description:
      "DarkLights — The Yakuzami Organizations adalah kolektif utama yang menaungi tiga pilar clan: Ryuvaries, Shavarah, dan Migra Anggles.",
    themeKey: "darklights",
    logoUrl: null as string | null,
    heroMediaUrl: null as string | null,
    heroMediaType: "image",
    hasClans: true,
    isPublished: true,
    sortOrder: 1,
    clans: [
      {
        id: "clan-ryuvaries",
        slug: "ryuvaries",
        name: "Ryuvaries",
        description: "Pilar strategi, kepemimpinan, dan garda depan The Yakuzami Organizations.",
        logoUrl: null as string | null,
        accentColor: "#DC2626",
        isActive: true,
        sortOrder: 1,
      },
      {
        id: "clan-shavarah",
        slug: "shavarah",
        name: "Shavarah",
        description: "Pilar diplomasi, jaringan komunitas, dan penggerak kolaborasi internal.",
        logoUrl: null as string | null,
        accentColor: "#B91C1C",
        isActive: true,
        sortOrder: 2,
      },
      {
        id: "clan-migra-anggles",
        slug: "migra-anggles",
        name: "Migra Anggles",
        description: "Pilar kreativitas, dokumentasi visual, dan penjaga tradisi organisasi.",
        logoUrl: null as string | null,
        accentColor: "#EF4444",
        isActive: true,
        sortOrder: 3,
      },
    ],
  },
  {
    id: "default-btd",
    slug: "brother-till-death",
    name: "Brother Till Death",
    displayTitle: "BROTHER TILL DEATH",
    subtitle: "Aliansi solid, ikatan abadi, satu suara dalam diam.",
    description:
      "Brother Till Death adalah aliansi keluarga yang terhubung erat dengan The Yakuzami Organizations. Berdiri atas prinsip kesetiaan murni dan persaudaraan tanpa sekat.",
    themeKey: "brother-till-death",
    logoUrl: null as string | null,
    heroMediaUrl: null as string | null,
    heroMediaType: "image",
    hasClans: false,
    isPublished: true,
    sortOrder: 2,
    clans: [],
  },
];

export const DEFAULT_HEADER_NAV = [
  { id: "nav-1", label: "Home", href: "/", isExternal: false },
  { id: "nav-2", label: "About", href: "/#about", isExternal: false },
  { id: "nav-3", label: "Organizations", href: "/#organizations", isExternal: false },
  { id: "nav-4", label: "DarkLights", href: "/organizations/darklights", isExternal: false },
  { id: "nav-5", label: "Brother Till Death", href: "/organizations/brother-till-death", isExternal: false },
  { id: "nav-6", label: "Activities", href: "/#activities", isExternal: false },
];

export async function getSiteSettings() {
  if (!isDatabaseConfigured()) return DEFAULT_SITE_SETTINGS;
  try {
    const settings = await prisma.siteSetting.findUnique({ where: { id: "default" } });
    return settings ?? DEFAULT_SITE_SETTINGS;
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function getPublicNavigation() {
  if (!isDatabaseConfigured()) {
    return {
      header: DEFAULT_HEADER_NAV,
      footer: [] as Array<{ id: string; label: string; href: string; isExternal: boolean }>,
    };
  }

  try {
    const [navItems, publishedPages] = await Promise.all([
      prisma.navigationItem.findMany({
        where: { isVisible: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.page.findMany({
        where: { status: PublishStatus.PUBLISHED },
        orderBy: { menuOrder: "asc" },
        select: {
          id: true,
          title: true,
          slug: true,
          showInHeader: true,
          showInFooter: true,
          buttonLabel: true,
          buttonUrl: true,
        },
      }),
    ]);

    const headerBase = navItems
      .filter((n) => n.placement === "HEADER")
      .map((n) => ({ id: n.id, label: n.label, href: n.href, isExternal: n.isExternal }));

    const footerBase = navItems
      .filter((n) => n.placement === "FOOTER")
      .map((n) => ({ id: n.id, label: n.label, href: n.href, isExternal: n.isExternal }));

    for (const p of publishedPages) {
      const targetHref = `/p/${p.slug}`;
      if (p.showInHeader && !headerBase.some((i) => i.href === targetHref)) {
        headerBase.push({ id: `page-h-${p.id}`, label: p.title, href: targetHref, isExternal: false });
      }
      if (p.showInFooter && !footerBase.some((i) => i.href === targetHref)) {
        footerBase.push({ id: `page-f-${p.id}`, label: p.title, href: targetHref, isExternal: false });
      }
    }

    return {
      header: headerBase.length > 0 ? headerBase : DEFAULT_HEADER_NAV,
      footer: footerBase,
    };
  } catch {
    return { header: DEFAULT_HEADER_NAV, footer: [] };
  }
}

export async function getPublicDashboardData() {
  const [settings, nav] = await Promise.all([getSiteSettings(), getPublicNavigation()]);

  if (!isDatabaseConfigured()) {
    return {
      settings,
      nav,
      organizations: DEFAULT_ORGANIZATIONS,
      activities: [],
      dashboardPages: [],
    };
  }

  try {
    const [organizations, activities, dashboardPages] = await Promise.all([
      prisma.organization.findMany({
        where: { isPublished: true },
        orderBy: { sortOrder: "asc" },
        include: {
          clans: { where: { isActive: true }, orderBy: { sortOrder: "asc" } },
          _count: { select: { members: { where: { isArchived: false, isVisible: true } }, activities: { where: { status: PublishStatus.PUBLISHED } } } },
        },
      }),
      prisma.activity.findMany({
        where: { status: PublishStatus.PUBLISHED },
        orderBy: [{ eventDate: "desc" }, { sortOrder: "asc" }],
        take: 6,
        include: {
          organization: { select: { name: true, slug: true } },
        },
      }),
      prisma.page.findMany({
        where: { status: PublishStatus.PUBLISHED, showInDashboard: true },
        orderBy: { menuOrder: "asc" },
      }),
    ]);

    return {
      settings,
      nav,
      organizations: organizations.length > 0 ? organizations : DEFAULT_ORGANIZATIONS,
      activities,
      dashboardPages,
    };
  } catch {
    return {
      settings,
      nav,
      organizations: DEFAULT_ORGANIZATIONS,
      activities: [],
      dashboardPages: [],
    };
  }
}

export async function getOrganizationPageData(slug: string) {
  if (!isDatabaseConfigured()) {
    const fallback = DEFAULT_ORGANIZATIONS.find((o) => o.slug === slug) ?? null;
    return fallback
      ? {
          organization: fallback,
          clans: fallback.clans,
          members: [],
          activities: [],
          aiSettings: slug === "darklights"
            ? {
                botName: "DarkLights AI",
                avatarUrl: null,
                welcomeMessage:
                  "Selamat datang di DarkLights AI. Tanyakan seputar sejarah, clan, dan aktivitas publik The Yakuzami Organizations.",
                isEnabled: true,
                maxMessageLength: 500,
              }
            : null,
        }
      : null;
  }

  try {
    const org = await prisma.organization.findUnique({
      where: { slug },
      include: {
        clans: { where: { isActive: true }, orderBy: { sortOrder: "asc" } },
        members: {
          where: { isArchived: false, isVisible: true },
          orderBy: { sortOrder: "asc" },
          include: {
            clan: { select: { id: true, name: true, slug: true, logoUrl: true, accentColor: true } },
          },
        },
        activities: {
          where: { status: PublishStatus.PUBLISHED },
          orderBy: [{ eventDate: "desc" }, { sortOrder: "asc" }],
          include: {
            images: { orderBy: { sortOrder: "asc" } },
          },
        },
      },
    });

    if (!org || !org.isPublished) return null;

    const aiSettings =
      slug === "darklights"
        ? await prisma.aiSetting.findUnique({
            where: { orgSlug: "darklights" },
            select: {
              botName: true,
              avatarUrl: true,
              welcomeMessage: true,
              isEnabled: true,
              maxMessageLength: true,
            },
          })
        : null;

    return {
      organization: org,
      clans: org.hasClans ? org.clans : [],
      members: org.members,
      activities: org.activities,
      aiSettings,
    };
  } catch {
    return null;
  }
}

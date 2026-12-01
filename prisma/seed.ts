import { PrismaClient, AdminRole, PublishStatus, NavPlacement, PageLayout } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@pekancommunity.local";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "ChangeMeImmediately!2026";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const superAdmin = await prisma.adminUser.upsert({
    where: { email: adminEmail.toLowerCase() },
    update: {},
    create: {
      email: adminEmail.toLowerCase(),
      name: "Super Admin",
      passwordHash,
      role: AdminRole.SUPER_ADMIN,
      isActive: true,
    },
  });

  await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      siteName: "PekanCommunity",
      tagline: "Satu komunitas. Banyak cerita.",
      heroLabel: "PEKANBARU, INDONESIA — COMMUNITY NETWORK",
      heroHeadline: "Satu komunitas. Banyak cerita.",
      heroDescription:
        "Pusat jaringan komunitas, organisasi, dan aliansi kreatif di Pekanbaru. Dibangun dengan disiplin, solidaritas, dan identitas yang kuat.",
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
    },
  });

  const darkLights = await prisma.organization.upsert({
    where: { slug: "darklights" },
    update: {},
    create: {
      slug: "darklights",
      name: "DarkLights",
      displayTitle: "THE YAKUZAMI ORGANIZATIONS",
      subtitle: "Kehormatan, ketertiban, dan persaudaraan dalam bayangan.",
      description:
        "DarkLights — The Yakuzami Organizations adalah kolektif utama yang menaungi tiga pilar clan: Ryuvaries, Shavarah, dan Migra Anggles. Berlandaskan loyalitas, strategi, dan solidaritas tanpa batas.",
      themeKey: "darklights",
      hasClans: true,
      isPublished: true,
      sortOrder: 1,
    },
  });

  const brotherTillDeath = await prisma.organization.upsert({
    where: { slug: "brother-till-death" },
    update: {},
    create: {
      slug: "brother-till-death",
      name: "Brother Till Death",
      displayTitle: "BROTHER TILL DEATH",
      subtitle: "Aliansi solid, ikatan abadi, satu suara dalam diam.",
      description:
        "Brother Till Death adalah aliansi keluarga yang terhubung erat dengan The Yakuzami Organizations. Berdiri atas prinsip kesetiaan murni, keteguhan sikap, dan persaudaraan tanpa sekat.",
      themeKey: "brother-till-death",
      hasClans: false,
      isPublished: true,
      sortOrder: 2,
    },
  });

  const clanDefs = [
    {
      slug: "ryuvaries",
      name: "Ryuvaries",
      description: "Pilar strategi, kepemimpinan, dan garda depan The Yakuzami Organizations.",
      accentColor: "#DC2626",
      sortOrder: 1,
    },
    {
      slug: "shavarah",
      name: "Shavarah",
      description: "Pilar diplomasi, jaringan komunitas, dan penggerak kolaborasi internal.",
      accentColor: "#B91C1C",
      sortOrder: 2,
    },
    {
      slug: "migra-anggles",
      name: "Migra Anggles",
      description: "Pilar kreativitas, dokumentasi visual, dan penjaga tradisi organisasi.",
      accentColor: "#EF4444",
      sortOrder: 3,
    },
  ];

  const clansBySlug: Record<string, string> = {};
  for (const clan of clanDefs) {
    const upserted = await prisma.clan.upsert({
      where: {
        organizationId_slug: {
          organizationId: darkLights.id,
          slug: clan.slug,
        },
      },
      update: {},
      create: {
        organizationId: darkLights.id,
        slug: clan.slug,
        name: clan.name,
        description: clan.description,
        accentColor: clan.accentColor,
        isActive: true,
        sortOrder: clan.sortOrder,
      },
    });
    clansBySlug[clan.slug] = upserted.id;
  }

  const existingMembersCount = await prisma.member.count();
  if (existingMembersCount === 0) {
    await prisma.member.createMany({
      data: [
        {
          organizationId: darkLights.id,
          clanId: clansBySlug["ryuvaries"],
          displayName: "Kurogane Ren",
          roleTitle: "Council Lead",
          bio: "Pengarah visi strategis dan penjaga kode kehormatan The Yakuzami Organizations.",
          isVisible: true,
          sortOrder: 1,
        },
        {
          organizationId: darkLights.id,
          clanId: clansBySlug["shavarah"],
          displayName: "Alya Nishimura",
          roleTitle: "Alliance Coordinator",
          bio: "Menjembatani komunikasi antar-clan serta koordinasi kegiatan komunitas di Pekanbaru.",
          isVisible: true,
          sortOrder: 2,
        },
        {
          organizationId: darkLights.id,
          clanId: clansBySlug["migra-anggles"],
          displayName: "Davian R.",
          roleTitle: "Visual & Archive Director",
          bio: "Mengkurasi dokumentasi, arsip visual, dan identitas editorial DarkLights.",
          isVisible: true,
          sortOrder: 3,
        },
        {
          organizationId: brotherTillDeath.id,
          clanId: null,
          displayName: "Raka Pratama",
          roleTitle: "Vanguard",
          bio: "Penjaga solidaritas dan koordinator pertemuan rutin aliansi Brother Till Death.",
          isVisible: true,
          sortOrder: 1,
        },
        {
          organizationId: brotherTillDeath.id,
          clanId: null,
          displayName: "Naufal Hakim",
          roleTitle: "Operations",
          bio: "Mengelola agenda lapangan dan kolaborasi lintas komunitas bersama PekanCommunity.",
          isVisible: true,
          sortOrder: 2,
        },
      ],
    });
  }

  const existingActivitiesCount = await prisma.activity.count();
  if (existingActivitiesCount === 0) {
    await prisma.activity.createMany({
      data: [
        {
          organizationId: darkLights.id,
          title: "Midnight Council Gathering — Pekanbaru",
          slug: "midnight-council-gathering",
          summary: "Pertemuan konsolidasi tiga clan untuk menyusun agenda kolaborasi dan dokumentasi tahunan.",
          category: "Gathering",
          status: PublishStatus.PUBLISHED,
          eventDate: new Date("2026-11-15T19:00:00Z"),
          sortOrder: 1,
        },
        {
          organizationId: darkLights.id,
          title: "Visual Archive & Editorial Night",
          slug: "visual-archive-night",
          summary: "Sesi pemotretan editorial dan kurasi arsip digital bersama divisi Migra Anggles.",
          category: "Editorial",
          status: PublishStatus.PUBLISHED,
          eventDate: new Date("2026-10-28T18:30:00Z"),
          sortOrder: 2,
        },
        {
          organizationId: brotherTillDeath.id,
          title: "Brotherhood Convoy & Solidarity Meet",
          slug: "brotherhood-convoy-meet",
          summary: "Agenda silaturahmi terbuka aliansi Brother Till Death bersama perwakilan PekanCommunity.",
          category: "Alliance",
          status: PublishStatus.PUBLISHED,
          eventDate: new Date("2026-11-20T16:00:00Z"),
          sortOrder: 1,
        },
      ],
    });
  }

  await prisma.aiSetting.upsert({
    where: { orgSlug: "darklights" },
    update: {},
    create: {
      orgSlug: "darklights",
      botName: "DarkLights AI",
      welcomeMessage:
        "Selamat datang di DarkLights AI. Tanyakan seputar sejarah publik, tiga clan (Ryuvaries, Shavarah, Migra Anggles), aktivitas, atau panduan PekanCommunity.",
      systemPrompt:
        "Kamu adalah DarkLights AI, asisten resmi untuk informasi publik DarkLights — The Yakuzami Organizations di platform PekanCommunity. Jawab dalam Bahasa Indonesia yang elegan, ringkas, dan akurat berdasarkan konteks publik. Jangan pernah mengarang data pribadi anggota.",
      isEnabled: true,
      maxMessageLength: 500,
    },
  });

  const existingNavCount = await prisma.navigationItem.count();
  if (existingNavCount === 0) {
    await prisma.navigationItem.createMany({
      data: [
        { label: "Home", href: "/", placement: NavPlacement.HEADER, sortOrder: 1, isVisible: true },
        { label: "About", href: "/#about", placement: NavPlacement.HEADER, sortOrder: 2, isVisible: true },
        { label: "Organizations", href: "/#organizations", placement: NavPlacement.HEADER, sortOrder: 3, isVisible: true },
        { label: "DarkLights", href: "/organizations/darklights", placement: NavPlacement.HEADER, sortOrder: 4, isVisible: true },
        { label: "Brother Till Death", href: "/organizations/brother-till-death", placement: NavPlacement.HEADER, sortOrder: 5, isVisible: true },
        { label: "Activities", href: "/#activities", placement: NavPlacement.HEADER, sortOrder: 6, isVisible: true },
      ],
    });
  }

  const existingPagesCount = await prisma.page.count();
  if (existingPagesCount === 0) {
    await prisma.page.create({
      data: {
        title: "Tentang Komunitas",
        slug: "community-guide",
        description: "Panduan resmi dan nilai dasar jaringan PekanCommunity.",
        status: PublishStatus.PUBLISHED,
        layout: PageLayout.INFO,
        menuOrder: 1,
        showInHeader: false,
        showInFooter: true,
        showInDashboard: true,
        buttonLabel: "Baca Panduan",
        buttonUrl: "/p/community-guide",
        buttonVisible: true,
        blocks: [
          {
            id: "blk-1",
            type: "heading",
            content: "Kode Etik & Solidaritas PekanCommunity",
            level: 2,
          },
          {
            id: "blk-2",
            type: "paragraph",
            content:
              "PekanCommunity dibangun sebagai ruang kolaborasi yang menghargai privasi, keteraturan, dan identitas setiap organisasi yang tergabung.",
          },
        ],
      },
    });
  }

  await prisma.auditLog.create({
    data: {
      actorId: superAdmin.id,
      actorEmail: superAdmin.email,
      action: "SYSTEM_SEED",
      entityType: "SYSTEM",
      summary: "Initial database seed executed",
    },
  });

  console.log("Seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

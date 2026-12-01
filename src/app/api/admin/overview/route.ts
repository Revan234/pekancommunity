import { NextResponse } from "next/server";
import { AdminRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

export async function GET() {
  const auth = await requireAdminApi(AdminRole.VIEWER);
  if (!auth.ok) return auth.response;

  try {
    const [
      siteSettings,
      organizations,
      clans,
      members,
      activities,
      pages,
      navItems,
      mediaAssets,
      aiSettings,
      auditLogs,
      adminUsers,
    ] = await Promise.all([
      prisma.siteSetting.findUnique({ where: { id: "default" } }),
      prisma.organization.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.clan.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.member.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        include: {
          organization: { select: { id: true, name: true, slug: true } },
          clan: { select: { id: true, name: true } },
        },
      }),
      prisma.activity.findMany({
        orderBy: [{ eventDate: "desc" }, { sortOrder: "asc" }],
        include: {
          organization: { select: { id: true, name: true, slug: true } },
        },
      }),
      prisma.page.findMany({ orderBy: { menuOrder: "asc" } }),
      prisma.navigationItem.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" }, take: 60 }),
      prisma.aiSetting.findUnique({ where: { orgSlug: "darklights" } }),
      prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
      auth.admin.role === AdminRole.SUPER_ADMIN
        ? prisma.adminUser.findMany({
            orderBy: { createdAt: "desc" },
            select: {
              id: true,
              email: true,
              name: true,
              role: true,
              isActive: true,
              lastLoginAt: true,
              createdAt: true,
            },
          })
        : Promise.resolve([]),
    ]);

    return NextResponse.json({
      currentAdmin: auth.admin,
      siteSettings,
      organizations,
      clans,
      members,
      activities,
      pages,
      navItems,
      mediaAssets,
      aiSettings,
      auditLogs,
      adminUsers,
    });
  } catch {
    return NextResponse.json({ error: "Gagal memuat data dashboard." }, { status: 500 });
  }
}

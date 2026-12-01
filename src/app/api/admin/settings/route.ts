import { NextResponse } from "next/server";
import { AdminRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, verifyCsrfOrigin } from "@/lib/auth";
import { siteSettingSchema } from "@/lib/validation";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function PUT(request: Request) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json({ error: "Origin tidak valid." }, { status: 403 });
  }

  const auth = await requireAdminApi(AdminRole.EDITOR);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = siteSettingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data pengaturan tidak valid." },
        { status: 400 }
      );
    }

    const data = { ...parsed.data };
    if (auth.admin.role !== AdminRole.SUPER_ADMIN) {
      delete data.ctrlPEnabled;
      delete data.sessionTtlHours;
    }

    const updated = await prisma.siteSetting.upsert({
      where: { id: "default" },
      update: data,
      create: { id: "default", ...data },
    });

    await recordAuditLog({
      actorId: auth.admin.userId,
      actorEmail: auth.admin.email,
      action: "SITE_SETTINGS_UPDATED",
      entityType: "SITE_SETTING",
      entityId: "default",
      summary: "Pengaturan homepage / situs diperbarui",
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ siteSettings: updated });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan pengaturan." }, { status: 500 });
  }
}

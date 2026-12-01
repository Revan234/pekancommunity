import { NextResponse } from "next/server";
import { AdminRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, verifyCsrfOrigin } from "@/lib/auth";
import { clanSchema } from "@/lib/validation";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json({ error: "Origin tidak valid." }, { status: 403 });
  }

  const auth = await requireAdminApi(AdminRole.EDITOR);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;

  try {
    const body = await request.json();
    const parsed = clanSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data clan tidak valid." },
        { status: 400 }
      );
    }

    const updated = await prisma.clan.update({
      where: { id },
      data: {
        name: parsed.data.name,
        description: parsed.data.description ?? null,
        logoUrl: parsed.data.logoUrl || null,
        accentColor: parsed.data.accentColor,
        isActive: parsed.data.isActive,
        sortOrder: parsed.data.sortOrder,
      },
    });

    await recordAuditLog({
      actorId: auth.admin.userId,
      actorEmail: auth.admin.email,
      action: "CLAN_UPDATED",
      entityType: "CLAN",
      entityId: updated.id,
      summary: `Clan badge diperbarui: ${updated.name}`,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ clan: updated });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui clan." }, { status: 500 });
  }
}

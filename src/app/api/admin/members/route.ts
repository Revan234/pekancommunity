import { NextResponse } from "next/server";
import { AdminRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, verifyCsrfOrigin } from "@/lib/auth";
import { memberSchema } from "@/lib/validation";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json({ error: "Origin tidak valid." }, { status: 403 });
  }

  const auth = await requireAdminApi(AdminRole.EDITOR);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = memberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data anggota tidak valid." },
        { status: 400 }
      );
    }

    const org = await prisma.organization.findUnique({
      where: { id: parsed.data.organizationId },
      select: { id: true, hasClans: true, name: true },
    });

    if (!org) {
      return NextResponse.json({ error: "Organisasi tidak ditemukan." }, { status: 404 });
    }

    const effectiveClanId = org.hasClans ? parsed.data.clanId || null : null;

    const member = await prisma.member.create({
      data: {
        organizationId: org.id,
        clanId: effectiveClanId,
        displayName: parsed.data.displayName,
        roleTitle: parsed.data.roleTitle,
        bio: parsed.data.bio ?? null,
        avatarUrl: parsed.data.avatarUrl || null,
        isVisible: parsed.data.isVisible,
        isArchived: parsed.data.isArchived,
        sortOrder: parsed.data.sortOrder,
      },
    });

    await recordAuditLog({
      actorId: auth.admin.userId,
      actorEmail: auth.admin.email,
      action: "MEMBER_CREATED",
      entityType: "MEMBER",
      entityId: member.id,
      summary: `Anggota ditambahkan ke ${org.name}: ${member.displayName}`,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ member }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal menambah anggota." }, { status: 500 });
  }
}

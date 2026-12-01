import { NextResponse } from "next/server";
import { AdminRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, verifyCsrfOrigin } from "@/lib/auth";
import { memberSchema } from "@/lib/validation";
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
    const parsed = memberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data anggota tidak valid." },
        { status: 400 }
      );
    }

    const org = await prisma.organization.findUnique({
      where: { id: parsed.data.organizationId },
      select: { id: true, hasClans: true },
    });

    if (!org) {
      return NextResponse.json({ error: "Organisasi tidak ditemukan." }, { status: 404 });
    }

    const effectiveClanId = org.hasClans ? parsed.data.clanId || null : null;

    const updated = await prisma.member.update({
      where: { id },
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
      action: "MEMBER_UPDATED",
      entityType: "MEMBER",
      entityId: updated.id,
      summary: `Anggota diperbarui: ${updated.displayName}`,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ member: updated });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui anggota." }, { status: 500 });
  }
}

export async function DELETE(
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
    const existing = await prisma.member.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Anggota tidak ditemukan." }, { status: 404 });
    }

    await prisma.member.delete({ where: { id } });

    await recordAuditLog({
      actorId: auth.admin.userId,
      actorEmail: auth.admin.email,
      action: "MEMBER_DELETED",
      entityType: "MEMBER",
      entityId: id,
      summary: `Anggota dihapus: ${existing.displayName}`,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal menghapus anggota." }, { status: 500 });
  }
}

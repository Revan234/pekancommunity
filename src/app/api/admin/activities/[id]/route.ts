import { NextResponse } from "next/server";
import { AdminRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, verifyCsrfOrigin } from "@/lib/auth";
import { activitySchema } from "@/lib/validation";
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
    const parsed = activitySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data aktivitas tidak valid." },
        { status: 400 }
      );
    }

    const updated = await prisma.activity.update({
      where: { id },
      data: {
        organizationId: parsed.data.organizationId,
        title: parsed.data.title,
        slug: parsed.data.slug,
        summary: parsed.data.summary,
        content: parsed.data.content ?? null,
        coverUrl: parsed.data.coverUrl || null,
        category: parsed.data.category,
        eventDate: parsed.data.eventDate ? new Date(parsed.data.eventDate) : undefined,
        status: parsed.data.status,
        sortOrder: parsed.data.sortOrder,
      },
    });

    await recordAuditLog({
      actorId: auth.admin.userId,
      actorEmail: auth.admin.email,
      action: "ACTIVITY_UPDATED",
      entityType: "ACTIVITY",
      entityId: updated.id,
      summary: `Aktivitas diperbarui: ${updated.title}`,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ activity: updated });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui aktivitas." }, { status: 400 });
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
    const existing = await prisma.activity.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Aktivitas tidak ditemukan." }, { status: 404 });
    }

    await prisma.activity.delete({ where: { id } });

    await recordAuditLog({
      actorId: auth.admin.userId,
      actorEmail: auth.admin.email,
      action: "ACTIVITY_DELETED",
      entityType: "ACTIVITY",
      entityId: id,
      summary: `Aktivitas dihapus: ${existing.title}`,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal menghapus aktivitas." }, { status: 500 });
  }
}

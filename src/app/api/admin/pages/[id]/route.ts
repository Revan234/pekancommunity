import { NextResponse } from "next/server";
import { AdminRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, verifyCsrfOrigin } from "@/lib/auth";
import { pageSchema } from "@/lib/validation";
import { sanitizeCustomHtml } from "@/lib/sanitize";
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
    const parsed = pageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data halaman tidak valid." },
        { status: 400 }
      );
    }

    const existing = await prisma.page.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Halaman tidak ditemukan." }, { status: 404 });
    }

    const data = { ...parsed.data };
    let nextCustomHtml = existing.customHtml;

    if (data.customHtml !== undefined && data.customHtml !== existing.customHtml) {
      if (auth.admin.role !== AdminRole.SUPER_ADMIN) {
        return NextResponse.json(
          { error: "Hanya Super Admin yang dapat mengubah HTML custom." },
          { status: 403 }
        );
      }
      nextCustomHtml = data.customHtml ? sanitizeCustomHtml(data.customHtml) : null;
    }

    const updated = await prisma.page.update({
      where: { id },
      data: {
        title: data.title,
        slug: data.slug,
        description: data.description ?? null,
        thumbnailUrl: data.thumbnailUrl || null,
        icon: data.icon ?? null,
        status: data.status,
        layout: data.layout,
        menuOrder: data.menuOrder,
        showInHeader: data.showInHeader,
        showInFooter: data.showInFooter,
        showInDashboard: data.showInDashboard,
        buttonLabel: data.buttonLabel ?? null,
        buttonUrl: data.buttonUrl || null,
        buttonPosition: data.buttonPosition,
        buttonVisible: data.buttonVisible,
        blocks: data.blocks,
        customHtml: nextCustomHtml,
      },
    });

    await recordAuditLog({
      actorId: auth.admin.userId,
      actorEmail: auth.admin.email,
      action: "PAGE_UPDATED",
      entityType: "PAGE",
      entityId: updated.id,
      summary: `Halaman diperbarui: ${updated.title} (${updated.status})`,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ page: updated });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui halaman." }, { status: 400 });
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
    const existing = await prisma.page.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Halaman tidak ditemukan." }, { status: 404 });
    }

    await prisma.page.delete({ where: { id } });

    await recordAuditLog({
      actorId: auth.admin.userId,
      actorEmail: auth.admin.email,
      action: "PAGE_DELETED",
      entityType: "PAGE",
      entityId: id,
      summary: `Halaman dihapus: ${existing.title}`,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal menghapus halaman." }, { status: 500 });
  }
}

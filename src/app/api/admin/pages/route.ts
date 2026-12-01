import { NextResponse } from "next/server";
import { AdminRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, verifyCsrfOrigin } from "@/lib/auth";
import { pageSchema } from "@/lib/validation";
import { sanitizeCustomHtml } from "@/lib/sanitize";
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
    const parsed = pageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data halaman tidak valid." },
        { status: 400 }
      );
    }

    const data = { ...parsed.data };
    if (data.customHtml && auth.admin.role !== AdminRole.SUPER_ADMIN) {
      return NextResponse.json(
        { error: "Hanya Super Admin yang dapat menyimpan HTML custom." },
        { status: 403 }
      );
    }

    const sanitizedHtml = data.customHtml ? sanitizeCustomHtml(data.customHtml) : null;

    const created = await prisma.page.create({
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
        customHtml: sanitizedHtml,
      },
    });

    await recordAuditLog({
      actorId: auth.admin.userId,
      actorEmail: auth.admin.email,
      action: "PAGE_CREATED",
      entityType: "PAGE",
      entityId: created.id,
      summary: `Halaman dibuat: ${created.title} (/p/${created.slug})`,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ page: created }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error && err.message.includes("Unique") ? "Slug halaman sudah digunakan." : "Gagal membuat halaman.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

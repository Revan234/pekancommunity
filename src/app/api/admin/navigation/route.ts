import { NextResponse } from "next/server";
import { AdminRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, verifyCsrfOrigin } from "@/lib/auth";
import { navItemSchema } from "@/lib/validation";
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
    const parsed = navItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Item navigasi tidak valid." },
        { status: 400 }
      );
    }

    const item = await prisma.navigationItem.create({
      data: parsed.data,
    });

    await recordAuditLog({
      actorId: auth.admin.userId,
      actorEmail: auth.admin.email,
      action: "NAV_CREATED",
      entityType: "NAVIGATION",
      entityId: item.id,
      summary: `Navigasi ditambahkan: ${item.label} (${item.href})`,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal menambah item navigasi." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json({ error: "Origin tidak valid." }, { status: 403 });
  }

  const auth = await requireAdminApi(AdminRole.EDITOR);
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "ID wajib diisi." }, { status: 400 });
    }

    await prisma.navigationItem.delete({ where: { id } });

    await recordAuditLog({
      actorId: auth.admin.userId,
      actorEmail: auth.admin.email,
      action: "NAV_DELETED",
      entityType: "NAVIGATION",
      entityId: id,
      summary: `Item navigasi dihapus (${id})`,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal menghapus navigasi." }, { status: 500 });
  }
}

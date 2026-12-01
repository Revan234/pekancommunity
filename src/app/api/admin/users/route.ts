import { NextResponse } from "next/server";
import { AdminRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { hashPassword, requireAdminApi, verifyCsrfOrigin } from "@/lib/auth";
import { createAdminUserSchema } from "@/lib/validation";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json({ error: "Origin tidak valid." }, { status: 403 });
  }

  const auth = await requireAdminApi(AdminRole.SUPER_ADMIN);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = createAdminUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data admin tidak valid." },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const created = await prisma.adminUser.create({
      data: {
        email: parsed.data.email.toLowerCase(),
        name: parsed.data.name,
        passwordHash,
        role: parsed.data.role,
        isActive: true,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    await recordAuditLog({
      actorId: auth.admin.userId,
      actorEmail: auth.admin.email,
      action: "ADMIN_USER_CREATED",
      entityType: "ADMIN_USER",
      entityId: created.id,
      summary: `Admin baru dibuat: ${created.email} (${created.role})`,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ user: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Email admin sudah terdaftar atau tidak valid." }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json({ error: "Origin tidak valid." }, { status: 403 });
  }

  const auth = await requireAdminApi(AdminRole.SUPER_ADMIN);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const userId = String(body.userId || "");
    const isActive = typeof body.isActive === "boolean" ? body.isActive : undefined;
    const role = body.role as AdminRole | undefined;

    if (!userId || userId === auth.admin.userId) {
      return NextResponse.json(
        { error: "Tidak dapat mengubah status atau role akun sendiri di sini." },
        { status: 400 }
      );
    }

    const updated = await prisma.adminUser.update({
      where: { id: userId },
      data: {
        ...(isActive !== undefined ? { isActive } : {}),
        ...(role && ["SUPER_ADMIN", "EDITOR", "VIEWER"].includes(role) ? { role } : {}),
      },
      select: { id: true, email: true, role: true, isActive: true },
    });

    if (isActive === false) {
      await prisma.adminSession.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }

    await recordAuditLog({
      actorId: auth.admin.userId,
      actorEmail: auth.admin.email,
      action: "ADMIN_USER_UPDATED",
      entityType: "ADMIN_USER",
      entityId: updated.id,
      summary: `Admin ${updated.email} diperbarui (role: ${updated.role}, active: ${updated.isActive})`,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ user: updated });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui admin user." }, { status: 400 });
  }
}

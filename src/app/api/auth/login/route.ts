import { NextResponse } from "next/server";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import {
  createAdminSession,
  SESSION_COOKIE_NAME,
  verifyCsrfOrigin,
  verifyPassword,
} from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation";
import { recordAuditLog } from "@/lib/audit";

export async function POST(request: Request) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json({ error: "Permintaan ditolak (origin tidak valid)." }, { status: 403 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database belum dikonfigurasi. Atur DATABASE_URL terlebih dahulu." },
      { status: 503 }
    );
  }

  const ip = getClientIp(request);
  const rate = checkRateLimit(`login:${ip}`, 8, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Terlalu banyak percobaan login. Coba lagi dalam ${rate.retryAfterSeconds} detik.` },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Input login tidak valid." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.adminUser.findUnique({ where: { email } });

    if (!user || !user.isActive) {
      await recordAuditLog({
        actorEmail: email,
        action: "ADMIN_LOGIN_FAILED",
        entityType: "AUTH",
        summary: "Login gagal: akun tidak ditemukan atau nonaktif",
        ipAddress: ip,
      });
      return NextResponse.json({ error: "Email atau password salah." }, { status: 401 });
    }

    const passwordValid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!passwordValid) {
      await recordAuditLog({
        actorId: user.id,
        actorEmail: user.email,
        action: "ADMIN_LOGIN_FAILED",
        entityType: "AUTH",
        summary: "Login gagal: password salah",
        ipAddress: ip,
      });
      return NextResponse.json({ error: "Email atau password salah." }, { status: 401 });
    }

    const siteSetting = await prisma.siteSetting.findUnique({
      where: { id: "default" },
      select: { sessionTtlHours: true },
    });

    const { cookieValue, expiresAt } = await createAdminSession({
      userId: user.id,
      ipAddress: ip,
      userAgent: request.headers.get("user-agent") ?? undefined,
      ttlHours: siteSetting?.sessionTtlHours ?? 12,
    });

    await prisma.adminUser.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: "ADMIN_LOGIN_SUCCESS",
      entityType: "AUTH",
      entityId: user.id,
      summary: `Admin ${user.email} (${user.role}) berhasil login`,
      ipAddress: ip,
    });

    const response = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });

    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: cookieValue,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: expiresAt,
    });

    return response;
  } catch {
    return NextResponse.json({ error: "Terjadi kesalahan saat memproses login." }, { status: 500 });
  }
}

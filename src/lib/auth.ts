import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { AdminRole } from "@prisma/client";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";

export const SESSION_COOKIE_NAME = "pc_admin_session";

const ROLE_WEIGHT: Record<AdminRole, number> = {
  VIEWER: 1,
  EDITOR: 2,
  SUPER_ADMIN: 3,
};

let devEphemeralSecret: string | null = null;

function getAuthSecret(): string {
  const envSecret = process.env.AUTH_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }
  if (process.env.NODE_ENV !== "production") {
    if (!devEphemeralSecret) {
      devEphemeralSecret = crypto.randomBytes(32).toString("hex");
    }
    return devEphemeralSecret;
  }
  throw new Error("AUTH_SECRET environment variable is not configured.");
}

export function hasRolePermission(userRole: AdminRole, minRole: AdminRole): boolean {
  return ROLE_WEIGHT[userRole] >= ROLE_WEIGHT[minRole];
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

function signToken(rawToken: string): string {
  const secret = getAuthSecret();
  const sig = crypto.createHmac("sha256", secret).update(rawToken).digest("hex");
  return `${rawToken}.${sig}`;
}

function verifySignedToken(cookieValue: string): string | null {
  const parts = cookieValue.split(".");
  if (parts.length !== 2) return null;
  const [rawToken, providedSig] = parts;
  if (!rawToken || !providedSig) return null;

  try {
    const secret = getAuthSecret();
    const expectedSig = crypto.createHmac("sha256", secret).update(rawToken).digest("hex");
    const a = Buffer.from(providedSig, "hex");
    const b = Buffer.from(expectedSig, "hex");
    if (a.length !== b.length) return null;
    if (!crypto.timingSafeEqual(a, b)) return null;
    return rawToken;
  } catch {
    return null;
  }
}

export interface AuthenticatedAdmin {
  sessionId: string;
  userId: string;
  email: string;
  name: string;
  role: AdminRole;
}

export async function createAdminSession(params: {
  userId: string;
  ipAddress?: string;
  userAgent?: string;
  ttlHours?: number;
}): Promise<{ cookieValue: string; expiresAt: Date }> {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const ttlHours = Math.min(Math.max(params.ttlHours ?? 12, 1), 168);
  const expiresAt = new Date(Date.now() + ttlHours * 60 * 60 * 1000);

  await prisma.adminSession.create({
    data: {
      userId: params.userId,
      tokenHash,
      ipAddress: params.ipAddress?.slice(0, 64),
      userAgent: params.userAgent?.slice(0, 255),
      expiresAt,
    },
  });

  return {
    cookieValue: signToken(rawToken),
    expiresAt,
  };
}

export async function getCurrentAdminSession(): Promise<AuthenticatedAdmin | null> {
  if (!isDatabaseConfigured()) return null;

  try {
    const cookieStore = await cookies();
    const cookieVal = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!cookieVal) return null;

    const rawToken = verifySignedToken(cookieVal);
    if (!rawToken) return null;

    const tokenHash = hashToken(rawToken);
    const session = await prisma.adminSession.findUnique({
      where: { tokenHash },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            isActive: true,
          },
        },
      },
    });

    if (!session) return null;
    if (session.revokedAt !== null) return null;
    if (session.expiresAt.getTime() <= Date.now()) return null;
    if (!session.user.isActive) return null;

    return {
      sessionId: session.id,
      userId: session.user.id,
      email: session.user.email,
      name: session.user.name,
      role: session.user.role,
    };
  } catch {
    return null;
  }
}

export async function revokeCurrentSession(): Promise<void> {
  if (!isDatabaseConfigured()) return;
  try {
    const cookieStore = await cookies();
    const cookieVal = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!cookieVal) return;

    const rawToken = verifySignedToken(cookieVal);
    if (!rawToken) return;

    const tokenHash = hashToken(rawToken);
    await prisma.adminSession.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  } catch {
    // Ignore errors during logout cleanup
  }
}

export async function requireAdminApi(
  minRole: AdminRole = AdminRole.VIEWER
): Promise<
  | { ok: true; admin: AuthenticatedAdmin }
  | { ok: false; response: NextResponse }
> {
  if (!isDatabaseConfigured()) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Database belum dikonfigurasi." },
        { status: 503 }
      ),
    };
  }

  const admin = await getCurrentAdminSession();
  if (!admin) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Autentikasi diperlukan." },
        { status: 401 }
      ),
    };
  }

  if (!hasRolePermission(admin.role, minRole)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Izin tidak mencukupi untuk aksi ini." },
        { status: 403 }
      ),
    };
  }

  return { ok: true, admin };
}

export function verifyCsrfOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) {
    return true;
  }

  const host = request.headers.get("host");
  const appUrl = process.env.APP_URL;

  try {
    const originHost = new URL(origin).host;
    if (host && originHost === host) return true;
    if (appUrl) {
      const expectedHost = new URL(appUrl).host;
      if (originHost === expectedHost) return true;
    }
    return false;
  } catch {
    return false;
  }
}

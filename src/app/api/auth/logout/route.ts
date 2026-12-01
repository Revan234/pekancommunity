import { NextResponse } from "next/server";
import {
  getCurrentAdminSession,
  revokeCurrentSession,
  SESSION_COOKIE_NAME,
  verifyCsrfOrigin,
} from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json({ error: "Origin tidak valid." }, { status: 403 });
  }

  const admin = await getCurrentAdminSession();
  await revokeCurrentSession();

  if (admin) {
    await recordAuditLog({
      actorId: admin.userId,
      actorEmail: admin.email,
      action: "ADMIN_LOGOUT",
      entityType: "AUTH",
      entityId: admin.userId,
      summary: `Admin ${admin.email} logout`,
      ipAddress: getClientIp(request),
    });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });

  return response;
}

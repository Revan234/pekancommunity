import { NextResponse } from "next/server";
import { AdminRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, verifyCsrfOrigin } from "@/lib/auth";
import { aiSettingSchema } from "@/lib/validation";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function PUT(request: Request) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json({ error: "Origin tidak valid." }, { status: 403 });
  }

  const auth = await requireAdminApi(AdminRole.EDITOR);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = aiSettingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Pengaturan AI tidak valid." },
        { status: 400 }
      );
    }

    const updated = await prisma.aiSetting.upsert({
      where: { orgSlug: "darklights" },
      update: {
        botName: parsed.data.botName,
        avatarUrl: parsed.data.avatarUrl || null,
        welcomeMessage: parsed.data.welcomeMessage,
        systemPrompt: parsed.data.systemPrompt,
        isEnabled: parsed.data.isEnabled,
        maxMessageLength: parsed.data.maxMessageLength,
      },
      create: {
        orgSlug: "darklights",
        botName: parsed.data.botName,
        avatarUrl: parsed.data.avatarUrl || null,
        welcomeMessage: parsed.data.welcomeMessage,
        systemPrompt: parsed.data.systemPrompt,
        isEnabled: parsed.data.isEnabled,
        maxMessageLength: parsed.data.maxMessageLength,
      },
    });

    await recordAuditLog({
      actorId: auth.admin.userId,
      actorEmail: auth.admin.email,
      action: "AI_SETTINGS_UPDATED",
      entityType: "AI_SETTING",
      entityId: updated.id,
      summary: `Pengaturan DarkLights AI diperbarui (enabled: ${updated.isEnabled})`,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ aiSettings: updated });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan pengaturan AI." }, { status: 500 });
  }
}

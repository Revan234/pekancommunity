import { NextResponse } from "next/server";
import { AdminRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, verifyCsrfOrigin } from "@/lib/auth";
import { activitySchema } from "@/lib/validation";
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
    const parsed = activitySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data aktivitas tidak valid." },
        { status: 400 }
      );
    }

    const created = await prisma.activity.create({
      data: {
        organizationId: parsed.data.organizationId,
        title: parsed.data.title,
        slug: parsed.data.slug,
        summary: parsed.data.summary,
        content: parsed.data.content ?? null,
        coverUrl: parsed.data.coverUrl || null,
        category: parsed.data.category,
        eventDate: parsed.data.eventDate ? new Date(parsed.data.eventDate) : new Date(),
        status: parsed.data.status,
        sortOrder: parsed.data.sortOrder,
        images: parsed.data.galleryUrls?.length
          ? {
              create: parsed.data.galleryUrls.map((url, idx) => ({
                imageUrl: url,
                sortOrder: idx,
              })),
            }
          : undefined,
      },
    });

    await recordAuditLog({
      actorId: auth.admin.userId,
      actorEmail: auth.admin.email,
      action: "ACTIVITY_CREATED",
      entityType: "ACTIVITY",
      entityId: created.id,
      summary: `Aktivitas dibuat: ${created.title}`,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ activity: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal menambah aktivitas." }, { status: 400 });
  }
}

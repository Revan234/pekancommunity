import { NextResponse } from "next/server";
import { AdminRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, verifyCsrfOrigin } from "@/lib/auth";
import { organizationUpdateSchema } from "@/lib/validation";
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
    const parsed = organizationUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data organisasi tidak valid." },
        { status: 400 }
      );
    }

    const updated = await prisma.organization.update({
      where: { id },
      data: {
        name: parsed.data.name,
        displayTitle: parsed.data.displayTitle,
        subtitle: parsed.data.subtitle,
        description: parsed.data.description,
        logoUrl: parsed.data.logoUrl || null,
        heroMediaUrl: parsed.data.heroMediaUrl || null,
        heroMediaType: parsed.data.heroMediaType,
        isPublished: parsed.data.isPublished,
      },
    });

    await recordAuditLog({
      actorId: auth.admin.userId,
      actorEmail: auth.admin.email,
      action: "ORGANIZATION_UPDATED",
      entityType: "ORGANIZATION",
      entityId: updated.id,
      summary: `Organisasi diperbarui: ${updated.name}`,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ organization: updated });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui organisasi." }, { status: 500 });
  }
}

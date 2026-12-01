import crypto from "node:crypto";
import path from "node:path";
import { mkdir, writeFile } from "node:fs/promises";
import { NextResponse } from "next/server";
import { AdminRole, MediaKind } from "@prisma/client";
import { put } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, verifyCsrfOrigin } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { recordAuditLog } from "@/lib/audit";

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

const ALLOWED_VIDEO_TYPES: Record<string, string> = {
  "video/mp4": ".mp4",
  "video/webm": ".webm",
};

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

export async function POST(request: Request) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json({ error: "Origin tidak valid." }, { status: 403 });
  }

  const auth = await requireAdminApi(AdminRole.EDITOR);
  if (!auth.ok) return auth.response;

  const ip = getClientIp(request);
  const rate = checkRateLimit(`upload:${auth.admin.userId}:${ip}`, 25, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak upload dalam waktu singkat." },
      { status: 429 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const title = String(formData.get("title") || "").trim().slice(0, 120);
    const altText = String(formData.get("altText") || "").trim().slice(0, 200);
    const kindRaw = String(formData.get("kind") || "IMAGE").toUpperCase();

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File wajib dipilih." }, { status: 400 });
    }

    const mime = file.type.toLowerCase();
    const isImage = mime in ALLOWED_IMAGE_TYPES;
    const isVideo = mime in ALLOWED_VIDEO_TYPES;

    if (!isImage && !isVideo) {
      return NextResponse.json(
        { error: "Tipe file tidak diizinkan. Gunakan JPG, PNG, WEBP, GIF, MP4, atau WEBM." },
        { status: 400 }
      );
    }

    const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
    if (file.size <= 0 || file.size > maxBytes) {
      return NextResponse.json(
        { error: `Ukuran file maksimal ${isVideo ? "50MB" : "10MB"}.` },
        { status: 400 }
      );
    }

    const ext = ALLOWED_IMAGE_TYPES[mime] ?? ALLOWED_VIDEO_TYPES[mime];
    const safeRandomName = `${crypto.randomUUID()}${ext}`;
    const kind: MediaKind = isVideo
      ? MediaKind.VIDEO
      : kindRaw === "LOGO"
        ? MediaKind.LOGO
        : MediaKind.IMAGE;

    let url = "";
    const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();

    if (blobToken) {
      const blob = await put(`pekancommunity/${safeRandomName}`, file, {
        access: "public",
        contentType: mime,
        token: blobToken,
      });
      url = blob.url;
    } else if (process.env.NODE_ENV !== "production") {
      const uploadDir = path.join(process.cwd(), "public", "uploads");
      await mkdir(uploadDir, { recursive: true });
      const buffer = Buffer.from(await file.arrayBuffer());
      await writeFile(path.join(uploadDir, safeRandomName), buffer);
      url = `/uploads/${safeRandomName}`;
    } else {
      return NextResponse.json(
        { error: "BLOB_READ_WRITE_TOKEN belum dikonfigurasi di environment Vercel." },
        { status: 503 }
      );
    }

    const asset = await prisma.mediaAsset.create({
      data: {
        title: title || file.name.slice(0, 120),
        fileName: safeRandomName,
        url,
        mimeType: mime,
        sizeBytes: file.size,
        kind,
        altText: altText || null,
        uploadedById: auth.admin.userId,
      },
    });

    await recordAuditLog({
      actorId: auth.admin.userId,
      actorEmail: auth.admin.email,
      action: "MEDIA_UPLOADED",
      entityType: "MEDIA_ASSET",
      entityId: asset.id,
      summary: `Media diunggah: ${asset.title} (${asset.kind})`,
      ipAddress: ip,
    });

    return NextResponse.json({ asset }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal mengunggah media." }, { status: 500 });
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
      return NextResponse.json({ error: "ID media wajib diisi." }, { status: 400 });
    }

    const existing = await prisma.mediaAsset.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Media tidak ditemukan." }, { status: 404 });
    }

    await prisma.mediaAsset.delete({ where: { id } });

    await recordAuditLog({
      actorId: auth.admin.userId,
      actorEmail: auth.admin.email,
      action: "MEDIA_DELETED",
      entityType: "MEDIA_ASSET",
      entityId: id,
      summary: `Media dihapus: ${existing.title}`,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal menghapus media." }, { status: 500 });
  }
}

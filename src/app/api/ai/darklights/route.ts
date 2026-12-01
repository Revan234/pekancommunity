import { NextResponse } from "next/server";
import { PublishStatus } from "@prisma/client";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { aiChatInputSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`ai-darklights:${ip}`, 15, 5 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Batas permintaan AI tercapai. Coba lagi dalam ${rate.retryAfterSeconds} detik.` },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  try {
    const body = await request.json();
    const parsed = aiChatInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Input tidak valid." },
        { status: 400 }
      );
    }

    let botName = "DarkLights AI";
    let systemPrompt =
      "Kamu adalah DarkLights AI, asisten resmi untuk informasi publik DarkLights — The Yakuzami Organizations di PekanCommunity.";
    let maxMessageLength = 500;
    let isEnabled = true;
    let publicContext = "";

    if (isDatabaseConfigured()) {
      const [aiSetting, org] = await Promise.all([
        prisma.aiSetting.findUnique({ where: { orgSlug: "darklights" } }),
        prisma.organization.findUnique({
          where: { slug: "darklights" },
          include: {
            clans: { where: { isActive: true }, orderBy: { sortOrder: "asc" } },
            activities: {
              where: { status: PublishStatus.PUBLISHED },
              orderBy: { eventDate: "desc" },
              take: 5,
            },
          },
        }),
      ]);

      if (aiSetting) {
        botName = aiSetting.botName;
        systemPrompt = aiSetting.systemPrompt;
        maxMessageLength = aiSetting.maxMessageLength;
        isEnabled = aiSetting.isEnabled;
      }

      if (org) {
        const clanList = org.clans
          .map((c) => `- ${c.name}: ${c.description ?? ""}`)
          .join("\n");
        const actList = org.activities
          .map((a) => `- ${a.title} (${a.category}): ${a.summary}`)
          .join("\n");
        publicContext = `\n\nInformasi Publik Organisasi:\nNama: ${org.name} (${org.displayTitle})\nDeskripsi: ${org.description}\nClan:\n${clanList}\nAktivitas Terbaru:\n${actList}`;
      }
    }

    if (!isEnabled) {
      return NextResponse.json({
        available: false,
        reply: `${botName} sedang dinonaktifkan oleh admin.`,
      });
    }

    if (parsed.data.message.length > maxMessageLength) {
      return NextResponse.json(
        { error: `Pesan melebihi batas maksimal ${maxMessageLength} karakter.` },
        { status: 400 }
      );
    }

    const apiKey = process.env.AI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json({
        available: false,
        reply: `${botName} sedang tidak tersedia saat ini karena layanan AI belum dikonfigurasi.`,
      });
    }

    const baseUrl = (process.env.AI_API_BASE_URL || "https://api.openai.com/v1").replace(/\/+$/, "");
    const model = process.env.AI_MODEL || "gpt-4o-mini";

    const historyMessages = (parsed.data.history ?? []).map((h) => ({
      role: h.role,
      content: h.content,
    }));

    const aiResponse = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.5,
        max_tokens: 450,
        messages: [
          { role: "system", content: `${systemPrompt}${publicContext}` },
          ...historyMessages,
          { role: "user", content: parsed.data.message },
        ],
      }),
    });

    if (!aiResponse.ok) {
      return NextResponse.json({
        available: false,
        reply: `${botName} sedang tidak tersedia saat ini. Silakan coba beberapa saat lagi.`,
      });
    }

    const aiJson = await aiResponse.json();
    const reply =
      aiJson?.choices?.[0]?.message?.content?.trim() ||
      `${botName} tidak dapat memberikan jawaban saat ini.`;

    return NextResponse.json({ available: true, reply });
  } catch {
    return NextResponse.json({
      available: false,
      reply: "DarkLights AI sedang tidak tersedia saat ini.",
    });
  }
}

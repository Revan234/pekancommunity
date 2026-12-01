import { z } from "zod";
import { isSafeUrl } from "@/lib/sanitize";

const safeUrlSchema = z
  .string()
  .trim()
  .max(1000)
  .refine((val) => val === "" || isSafeUrl(val), {
    message: "URL harus menggunakan http(s) atau path internal yang valid.",
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Email tidak valid.").max(200),
  password: z.string().min(6, "Password minimal 6 karakter.").max(200),
});

export const siteSettingSchema = z.object({
  siteName: z.string().trim().min(2).max(100),
  tagline: z.string().trim().min(2).max(200),
  heroLabel: z.string().trim().min(2).max(150),
  heroHeadline: z.string().trim().min(2).max(200),
  heroDescription: z.string().trim().min(5).max(800),
  heroVideoUrl: safeUrlSchema.optional().nullable(),
  heroPosterUrl: safeUrlSchema.optional().nullable(),
  logoUrl: safeUrlSchema.optional().nullable(),
  primaryCtaLabel: z.string().trim().min(1).max(60),
  primaryCtaHref: safeUrlSchema,
  secondaryCtaLabel: z.string().trim().min(1).max(60),
  secondaryCtaHref: safeUrlSchema,
  headerCtaLabel: z.string().trim().min(1).max(60),
  headerCtaHref: safeUrlSchema,
  aboutTitle: z.string().trim().min(2).max(150),
  aboutDescription: z.string().trim().min(5).max(1000),
  footerText: z.string().trim().min(2).max(200),
  ctrlPEnabled: z.boolean().optional(),
  sessionTtlHours: z.number().int().min(1).max(168).optional(),
});

export const pageBlockSchema = z.object({
  id: z.string().trim().min(1).max(60),
  type: z.enum([
    "section",
    "heading",
    "paragraph",
    "image",
    "video",
    "gallery",
    "button",
    "member_list",
    "activity_list",
  ]),
  content: z.string().max(5000).optional(),
  level: z.number().int().min(1).max(4).optional(),
  mediaUrl: safeUrlSchema.optional(),
  caption: z.string().max(300).optional(),
  buttonLabel: z.string().max(80).optional(),
  buttonUrl: safeUrlSchema.optional(),
  orgSlug: z.string().max(80).optional(),
  items: z.array(z.string().max(1000)).max(20).optional(),
});

export const pageSchema = z.object({
  title: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung.")
    .max(100),
  description: z.string().trim().max(500).optional().nullable(),
  thumbnailUrl: safeUrlSchema.optional().nullable(),
  icon: z.string().trim().max(40).optional().nullable(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  layout: z.enum(["LANDING", "ORGANIZATION", "GALLERY", "INFO", "COMPONENT_CUSTOM"]),
  menuOrder: z.number().int().min(0).max(999).default(0),
  showInHeader: z.boolean().default(false),
  showInFooter: z.boolean().default(false),
  showInDashboard: z.boolean().default(true),
  buttonLabel: z.string().trim().max(60).optional().nullable(),
  buttonUrl: safeUrlSchema.optional().nullable(),
  buttonPosition: z.enum(["hero", "section", "footer"]).default("hero"),
  buttonVisible: z.boolean().default(false),
  blocks: z.array(pageBlockSchema).max(50).default([]),
  customHtml: z.string().max(20000).optional().nullable(),
});

export const organizationUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  displayTitle: z.string().trim().min(2).max(160),
  subtitle: z.string().trim().min(2).max(300),
  description: z.string().trim().min(5).max(1500),
  logoUrl: safeUrlSchema.optional().nullable(),
  heroMediaUrl: safeUrlSchema.optional().nullable(),
  heroMediaType: z.enum(["image", "video"]).default("image"),
  isPublished: z.boolean().default(true),
});

export const clanSchema = z.object({
  id: z.string().optional(),
  organizationId: z.string().min(1),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(500).optional().nullable(),
  logoUrl: safeUrlSchema.optional().nullable(),
  accentColor: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Warna harus format hex #RRGGBB")
    .default("#DC2626"),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).default(0),
});

export const memberSchema = z.object({
  organizationId: z.string().min(1),
  clanId: z.string().optional().nullable(),
  displayName: z.string().trim().min(2).max(100),
  roleTitle: z.string().trim().min(2).max(100),
  bio: z.string().trim().max(600).optional().nullable(),
  avatarUrl: safeUrlSchema.optional().nullable(),
  isVisible: z.boolean().default(true),
  isArchived: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(999).default(0),
});

export const activitySchema = z.object({
  organizationId: z.string().min(1),
  title: z.string().trim().min(2).max(160),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug tidak valid.")
    .max(120),
  summary: z.string().trim().min(5).max(600),
  content: z.string().trim().max(5000).optional().nullable(),
  coverUrl: safeUrlSchema.optional().nullable(),
  category: z.string().trim().min(2).max(50).default("Community"),
  eventDate: z.string().datetime().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("PUBLISHED"),
  sortOrder: z.number().int().min(0).max(999).default(0),
  galleryUrls: z.array(safeUrlSchema).max(12).optional(),
});

export const navItemSchema = z.object({
  label: z.string().trim().min(1).max(60),
  href: safeUrlSchema.refine((v) => v.length > 0, "URL tujuan wajib diisi."),
  placement: z.enum(["HEADER", "FOOTER", "DASHBOARD"]).default("HEADER"),
  isExternal: z.boolean().default(false),
  isVisible: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).default(0),
});

export const aiSettingSchema = z.object({
  botName: z.string().trim().min(2).max(80),
  avatarUrl: safeUrlSchema.optional().nullable(),
  welcomeMessage: z.string().trim().min(2).max(600),
  systemPrompt: z.string().trim().min(10).max(3000),
  isEnabled: z.boolean(),
  maxMessageLength: z.number().int().min(50).max(2000),
});

export const aiChatInputSchema = z.object({
  message: z.string().trim().min(1, "Pesan tidak boleh kosong.").max(2000),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(2000),
      })
    )
    .max(10)
    .optional(),
});

export const createAdminUserSchema = z.object({
  email: z.string().trim().email().max(200),
  name: z.string().trim().min(2).max(100),
  password: z
    .string()
    .min(10, "Password minimal 10 karakter.")
    .max(200)
    .regex(/[A-Z]/, "Harus mengandung huruf besar.")
    .regex(/[0-9]/, "Harus mengandung angka."),
  role: z.enum(["SUPER_ADMIN", "EDITOR", "VIEWER"]),
});

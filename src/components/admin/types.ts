import type { AdminRole } from "@prisma/client";
import type { PageBlock } from "@/components/PageBlockRenderer";

export interface AdminUserSummary {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  isActive: boolean;
  lastLoginAt?: string | null;
  createdAt: string;
}

export interface AdminOverviewPayload {
  currentAdmin: {
    userId: string;
    email: string;
    name: string;
    role: AdminRole;
  };
  siteSettings: {
    id: string;
    siteName: string;
    tagline: string;
    heroLabel: string;
    heroHeadline: string;
    heroDescription: string;
    heroVideoUrl: string | null;
    heroPosterUrl: string | null;
    logoUrl: string | null;
    primaryCtaLabel: string;
    primaryCtaHref: string;
    secondaryCtaLabel: string;
    secondaryCtaHref: string;
    headerCtaLabel: string;
    headerCtaHref: string;
    aboutTitle: string;
    aboutDescription: string;
    footerText: string;
    ctrlPEnabled: boolean;
    sessionTtlHours: number;
  } | null;
  organizations: Array<{
    id: string;
    slug: string;
    name: string;
    displayTitle: string;
    subtitle: string;
    description: string;
    themeKey: string;
    logoUrl: string | null;
    heroMediaUrl: string | null;
    heroMediaType: string;
    hasClans: boolean;
    isPublished: boolean;
  }>;
  clans: Array<{
    id: string;
    organizationId: string;
    slug: string;
    name: string;
    description: string | null;
    logoUrl: string | null;
    accentColor: string;
    isActive: boolean;
    sortOrder: number;
  }>;
  members: Array<{
    id: string;
    organizationId: string;
    clanId: string | null;
    displayName: string;
    roleTitle: string;
    bio: string | null;
    avatarUrl: string | null;
    isVisible: boolean;
    isArchived: boolean;
    sortOrder: number;
    organization: { id: string; name: string; slug: string };
    clan: { id: string; name: string } | null;
  }>;
  activities: Array<{
    id: string;
    organizationId: string;
    title: string;
    slug: string;
    summary: string;
    content: string | null;
    coverUrl: string | null;
    category: string;
    eventDate: string;
    status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
    sortOrder: number;
    organization: { id: string; name: string; slug: string };
  }>;
  pages: Array<{
    id: string;
    title: string;
    slug: string;
    description: string | null;
    thumbnailUrl: string | null;
    icon: string | null;
    status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
    layout: "LANDING" | "ORGANIZATION" | "GALLERY" | "INFO" | "COMPONENT_CUSTOM";
    menuOrder: number;
    showInHeader: boolean;
    showInFooter: boolean;
    showInDashboard: boolean;
    buttonLabel: string | null;
    buttonUrl: string | null;
    buttonPosition: "hero" | "section" | "footer";
    buttonVisible: boolean;
    blocks: PageBlock[];
    customHtml: string | null;
  }>;
  navItems: Array<{
    id: string;
    label: string;
    href: string;
    placement: "HEADER" | "FOOTER" | "DASHBOARD";
    isExternal: boolean;
    isVisible: boolean;
    sortOrder: number;
  }>;
  mediaAssets: Array<{
    id: string;
    title: string;
    fileName: string;
    url: string;
    mimeType: string;
    sizeBytes: number;
    kind: "IMAGE" | "VIDEO" | "LOGO";
    altText: string | null;
    createdAt: string;
  }>;
  aiSettings: {
    id: string;
    orgSlug: string;
    botName: string;
    avatarUrl: string | null;
    welcomeMessage: string;
    systemPrompt: string;
    isEnabled: boolean;
    maxMessageLength: number;
  } | null;
  auditLogs: Array<{
    id: string;
    actorEmail: string | null;
    action: string;
    entityType: string;
    summary: string;
    ipAddress: string | null;
    createdAt: string;
  }>;
  adminUsers: AdminUserSummary[];
}

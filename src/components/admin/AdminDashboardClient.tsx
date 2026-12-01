"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { AdminRole } from "@prisma/client";
import {
  LayoutDashboard,
  FileText,
  Home,
  Image as ImageIcon,
  Building2,
  Users,
  Calendar,
  Navigation,
  Bot,
  UserCog,
  ScrollText,
  ShieldCheck,
  LogOut,
  ExternalLink,
  Plus,
  Trash2,
  Eye,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Upload,
  Copy,
} from "lucide-react";
import { AdminCommandPalette, type AdminSection } from "./AdminCommandPalette";
import type { AdminOverviewPayload } from "./types";
import type { PageBlock } from "@/components/PageBlockRenderer";

interface AdminDashboardClientProps {
  initialAdmin: {
    userId: string;
    email: string;
    name: string;
    role: AdminRole;
  };
}

const SIDEBAR_ITEMS: Array<{
  id: AdminSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  superOnly?: boolean;
}> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "pages", label: "Page Manager", icon: FileText },
  { id: "homepage", label: "Homepage / Hero", icon: Home },
  { id: "media", label: "Media Library", icon: ImageIcon },
  { id: "organizations", label: "Organizations", icon: Building2 },
  { id: "members", label: "Members", icon: Users },
  { id: "activities", label: "Activities", icon: Calendar },
  { id: "navigation", label: "Navigation & Buttons", icon: Navigation },
  { id: "ai", label: "AI Bot Settings", icon: Bot },
  { id: "users", label: "Admin Users & Roles", icon: UserCog, superOnly: true },
  { id: "audit", label: "Audit Logs", icon: ScrollText },
  { id: "security", label: "Security Settings", icon: ShieldCheck, superOnly: true },
];

export function AdminDashboardClient({ initialAdmin }: AdminDashboardClientProps) {
  const router = useRouter();
  const [section, setSection] = useState<AdminSection>("overview");
  const [data, setData] = useState<AdminOverviewPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const canEdit = initialAdmin.role === "SUPER_ADMIN" || initialAdmin.role === "EDITOR";
  const isSuperAdmin = initialAdmin.role === "SUPER_ADMIN";

  const notify = useCallback((type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4500);
  }, []);

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      const json = await res.json();
      if (!res.ok) {
        notify("error", json.error || "Gagal memuat data.");
        return;
      }
      setData(json);
    } catch {
      notify("error", "Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }, [notify, router]);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  // --- Form states ---
  const [siteForm, setSiteForm] = useState<NonNullable<AdminOverviewPayload["siteSettings"]> | null>(null);
  useEffect(() => {
    if (data?.siteSettings) setSiteForm(data.siteSettings);
  }, [data?.siteSettings]);

  // Page form
  const [editingPageId, setEditingPageId] = useState<string | null>(null);
  const [pageForm, setPageForm] = useState({
    title: "",
    slug: "",
    description: "",
    status: "DRAFT" as "DRAFT" | "PUBLISHED" | "ARCHIVED",
    layout: "LANDING" as "LANDING" | "ORGANIZATION" | "GALLERY" | "INFO" | "COMPONENT_CUSTOM",
    menuOrder: 0,
    showInHeader: false,
    showInFooter: false,
    showInDashboard: true,
    buttonLabel: "",
    buttonUrl: "",
    buttonPosition: "hero" as "hero" | "section" | "footer",
    buttonVisible: false,
    blocks: [] as PageBlock[],
    customHtml: "",
  });

  function resetPageForm() {
    setEditingPageId(null);
    setPageForm({
      title: "",
      slug: "",
      description: "",
      status: "DRAFT",
      layout: "LANDING",
      menuOrder: 0,
      showInHeader: false,
      showInFooter: false,
      showInDashboard: true,
      buttonLabel: "",
      buttonUrl: "",
      buttonPosition: "hero",
      buttonVisible: false,
      blocks: [
        { id: `blk-${Date.now()}`, type: "heading", content: "Judul Seksi", level: 2 },
        { id: `blk-${Date.now() + 1}`, type: "paragraph", content: "Isi konten halaman." },
      ],
      customHtml: "",
    });
  }

  // Member form
  const [memberForm, setMemberForm] = useState({
    organizationId: "",
    clanId: "",
    displayName: "",
    roleTitle: "",
    bio: "",
    avatarUrl: "",
    isVisible: true,
    sortOrder: 0,
  });

  // Activity form
  const [activityForm, setActivityForm] = useState({
    organizationId: "",
    title: "",
    slug: "",
    summary: "",
    coverUrl: "",
    category: "Community",
    status: "PUBLISHED" as "DRAFT" | "PUBLISHED" | "ARCHIVED",
  });

  // Nav form
  const [navForm, setNavForm] = useState({
    label: "",
    href: "",
    placement: "HEADER" as "HEADER" | "FOOTER" | "DASHBOARD",
    isExternal: false,
    sortOrder: 10,
  });

  // AI form
  const [aiForm, setAiForm] = useState({
    botName: "DarkLights AI",
    avatarUrl: "",
    welcomeMessage: "",
    systemPrompt: "",
    isEnabled: true,
    maxMessageLength: 500,
  });

  useEffect(() => {
    if (data?.aiSettings) {
      setAiForm({
        botName: data.aiSettings.botName,
        avatarUrl: data.aiSettings.avatarUrl ?? "",
        welcomeMessage: data.aiSettings.welcomeMessage,
        systemPrompt: data.aiSettings.systemPrompt,
        isEnabled: data.aiSettings.isEnabled,
        maxMessageLength: data.aiSettings.maxMessageLength,
      });
    }
    if (data?.organizations?.length && !memberForm.organizationId) {
      setMemberForm((prev) => ({ ...prev, organizationId: data.organizations[0].id }));
      setActivityForm((prev) => ({ ...prev, organizationId: data.organizations[0].id }));
    }
  }, [data, memberForm.organizationId]);

  // New Admin User form
  const [newUserForm, setNewUserForm] = useState({
    email: "",
    name: "",
    password: "",
    role: "EDITOR" as AdminRole,
  });

  // Media upload state
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadKind, setUploadKind] = useState<"IMAGE" | "VIDEO" | "LOGO">("IMAGE");

  async function apiMutate(url: string, method: string, body?: unknown, successMsg?: string) {
    setSaving(true);
    try {
      const res = await fetch(url, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const json = await res.json();
      if (!res.ok) {
        notify("error", json.error || "Operasi gagal.");
        return false;
      }
      if (successMsg) notify("success", successMsg);
      await fetchOverview();
      return true;
    } catch {
      notify("error", "Kesalahan jaringan saat menyimpan.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleUploadMedia(e: React.FormEvent) {
    e.preventDefault();
    if (!uploadFile) return;
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("file", uploadFile);
      fd.append("title", uploadTitle || uploadFile.name);
      fd.append("kind", uploadKind);

      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) {
        notify("error", json.error || "Upload gagal.");
        return;
      }
      notify("success", "Media berhasil diunggah.");
      setUploadFile(null);
      setUploadTitle("");
      await fetchOverview();
    } catch {
      notify("error", "Gagal mengunggah file.");
    } finally {
      setSaving(false);
    }
  }

  const selectedMemberOrg = data?.organizations.find((o) => o.id === memberForm.organizationId);

  return (
    <div className="flex min-h-screen bg-[#060608] text-[#F5F5F7]">
      {/* SIDEBAR */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/10 bg-[#0A0A0E] lg:flex">
        <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
          <span className="flex h-8 w-8 items-center justify-center border border-red-600/60 bg-red-600/15 text-xs font-extrabold text-red-500">
            PC
          </span>
          <div>
            <p className="text-xs font-bold tracking-wider text-white uppercase">
              PekanCommunity
            </p>
            <p className="font-mono text-[10px] text-zinc-500 uppercase">Admin CMS</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Admin Sidebar">
          {SIDEBAR_ITEMS.filter((item) => !item.superOnly || isSuperAdmin).map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`flex w-full items-center gap-3 px-3 py-2.5 text-left text-xs font-medium transition ${
                  active
                    ? "border-l-2 border-red-600 bg-red-600/10 text-white"
                    : "text-zinc-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "text-red-500" : "text-zinc-500"}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="mb-3">
            <p className="truncate text-xs font-semibold text-white">{initialAdmin.name}</p>
            <p className="truncate text-[11px] text-zinc-500">{initialAdmin.email}</p>
            <span className="mt-1 inline-block border border-red-600/40 bg-red-600/10 px-2 py-0.5 font-mono text-[10px] text-red-400">
              {initialAdmin.role}
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 border border-white/10 bg-black/50 px-3 py-2 text-xs text-zinc-300 transition hover:border-red-600/50 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN AREA */}
      <div className="flex flex-1 flex-col">
        {/* TOPBAR */}
        <header className="flex h-16 items-center justify-between border-b border-white/10 bg-[#08080C] px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <select
              aria-label="Pilih menu admin"
              value={section}
              onChange={(e) => setSection(e.target.value as AdminSection)}
              className="border border-white/10 bg-[#0E0E13] px-3 py-1.5 text-xs text-white lg:hidden"
            >
              {SIDEBAR_ITEMS.filter((i) => !i.superOnly || isSuperAdmin).map((i) => (
                <option key={i.id} value={i.id}>
                  {i.label}
                </option>
              ))}
            </select>
            <h1 className="hidden text-sm font-semibold tracking-wider text-white uppercase lg:block">
              {SIDEBAR_ITEMS.find((i) => i.id === section)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <AdminCommandPalette
              role={initialAdmin.role}
              onNavigate={(s) => setSection(s)}
              onNewPage={() => {
                resetPageForm();
                setSection("pages");
              }}
              onPreview={() => window.open("/", "_blank")}
              onLogout={handleLogout}
            />
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 border border-white/10 px-3 py-1.5 text-xs text-zinc-300 hover:border-white/30 hover:text-white"
            >
              <span>Lihat Situs</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        </header>

        {/* TOAST */}
        {toast && (
          <div
            className={`mx-4 mt-4 flex items-center gap-2 border px-4 py-3 text-xs sm:mx-6 ${
              toast.type === "success"
                ? "border-emerald-500/40 bg-emerald-950/40 text-emerald-200"
                : "border-red-500/40 bg-red-950/40 text-red-200"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        {!canEdit && (
          <div className="mx-4 mt-4 border border-amber-500/30 bg-amber-950/30 px-4 py-2.5 text-xs text-amber-200 sm:mx-6">
            Anda masuk dengan role <strong>VIEWER</strong> (hanya-baca). Perubahan data dinonaktifkan.
          </div>
        )}

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {loading || !data ? (
            <div className="flex h-64 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-red-500" />
            </div>
          ) : (
            <div className="mx-auto max-w-6xl space-y-8">
              {/* 1. OVERVIEW */}
              {section === "overview" && (
                <div className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                      { label: "Organisasi", value: data.organizations.length },
                      { label: "Anggota Terdaftar", value: data.members.length },
                      { label: "Aktivitas", value: data.activities.length },
                      { label: "Halaman Dinamis", value: data.pages.length },
                    ].map((stat) => (
                      <div key={stat.label} className="border border-white/10 bg-[#0D0D12] p-5">
                        <p className="font-mono text-[11px] tracking-widest text-zinc-500 uppercase">
                          {stat.label}
                        </p>
                        <p className="mt-2 text-3xl font-bold text-white">{stat.value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="border border-white/10 bg-[#0D0D12] p-6">
                    <h2 className="text-sm font-bold tracking-wider text-white uppercase">
                      Aktivitas Admin Terbaru
                    </h2>
                    <div className="mt-4 divide-y divide-white/5">
                      {data.auditLogs.slice(0, 8).map((log) => (
                        <div key={log.id} className="flex items-center justify-between py-3 text-xs">
                          <div>
                            <span className="font-mono text-red-400">{log.action}</span>
                            <span className="mx-2 text-zinc-600">•</span>
                            <span className="text-zinc-300">{log.summary}</span>
                          </div>
                          <span className="text-zinc-500">
                            {new Date(log.createdAt).toLocaleString("id-ID")}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 2. PAGE MANAGER */}
              {section === "pages" && (
                <div className="grid gap-6 lg:grid-cols-12">
                  <div className="space-y-4 lg:col-span-5">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-bold tracking-wider text-white uppercase">
                        Daftar Halaman ({data.pages.length})
                      </h2>
                      {canEdit && (
                        <button
                          type="button"
                          onClick={resetPageForm}
                          className="inline-flex items-center gap-1.5 bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-500"
                        >
                          <Plus className="h-3.5 w-3.5" /> Baru
                        </button>
                      )}
                    </div>

                    <div className="space-y-2">
                      {data.pages.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between border border-white/10 bg-[#0D0D12] p-4"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-white">{p.title}</p>
                            <p className="font-mono text-[11px] text-zinc-500">
                              /p/{p.slug} • {p.status} • {p.layout}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <a
                              href={`/p/${p.slug}?preview=1`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 text-zinc-400 hover:text-white"
                              title="Preview"
                            >
                              <Eye className="h-4 w-4" />
                            </a>
                            {canEdit && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingPageId(p.id);
                                    setPageForm({
                                      title: p.title,
                                      slug: p.slug,
                                      description: p.description ?? "",
                                      status: p.status,
                                      layout: p.layout,
                                      menuOrder: p.menuOrder,
                                      showInHeader: p.showInHeader,
                                      showInFooter: p.showInFooter,
                                      showInDashboard: p.showInDashboard,
                                      buttonLabel: p.buttonLabel ?? "",
                                      buttonUrl: p.buttonUrl ?? "",
                                      buttonPosition: p.buttonPosition,
                                      buttonVisible: p.buttonVisible,
                                      blocks: Array.isArray(p.blocks) ? p.blocks : [],
                                      customHtml: p.customHtml ?? "",
                                    });
                                  }}
                                  className="border border-white/10 px-2.5 py-1 text-xs text-zinc-300 hover:text-white"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (window.confirm(`Hapus halaman "${p.title}"?`)) {
                                      apiMutate(`/api/admin/pages/${p.id}`, "DELETE", undefined, "Halaman dihapus.");
                                    }
                                  }}
                                  className="p-1.5 text-zinc-500 hover:text-red-400"
                                  aria-label="Hapus halaman"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!canEdit) return;
                      const url = editingPageId ? `/api/admin/pages/${editingPageId}` : "/api/admin/pages";
                      const method = editingPageId ? "PUT" : "POST";
                      const ok = await apiMutate(url, method, pageForm, "Halaman berhasil disimpan.");
                      if (ok && !editingPageId) resetPageForm();
                    }}
                    className="space-y-4 border border-white/10 bg-[#0D0D12] p-6 lg:col-span-7"
                  >
                    <h3 className="text-sm font-bold tracking-wider text-white uppercase">
                      {editingPageId ? "Edit Halaman" : "Buat Halaman Baru"}
                    </h3>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs text-zinc-400">Nama Halaman</label>
                        <input
                          required
                          disabled={!canEdit}
                          value={pageForm.title}
                          onChange={(e) => setPageForm({ ...pageForm, title: e.target.value })}
                          className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-zinc-400">Slug URL</label>
                        <input
                          required
                          disabled={!canEdit}
                          value={pageForm.slug}
                          onChange={(e) => setPageForm({ ...pageForm, slug: e.target.value.toLowerCase() })}
                          placeholder="tentang-kami"
                          className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-zinc-400">Status</label>
                        <select
                          disabled={!canEdit}
                          value={pageForm.status}
                          onChange={(e) => setPageForm({ ...pageForm, status: e.target.value as typeof pageForm.status })}
                          className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white"
                        >
                          <option value="DRAFT">DRAFT</option>
                          <option value="PUBLISHED">PUBLISHED</option>
                          <option value="ARCHIVED">ARCHIVED</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-zinc-400">Template Layout</label>
                        <select
                          disabled={!canEdit}
                          value={pageForm.layout}
                          onChange={(e) => setPageForm({ ...pageForm, layout: e.target.value as typeof pageForm.layout })}
                          className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white"
                        >
                          <option value="LANDING">Landing Page</option>
                          <option value="ORGANIZATION">Organization</option>
                          <option value="GALLERY">Galeri / Aktivitas</option>
                          <option value="INFO">Informasi</option>
                          <option value="COMPONENT_CUSTOM">Custom Komponen</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Deskripsi</label>
                      <textarea
                        rows={2}
                        disabled={!canEdit}
                        value={pageForm.description}
                        onChange={(e) => setPageForm({ ...pageForm, description: e.target.value })}
                        className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white"
                      />
                    </div>

                    <div className="flex flex-wrap gap-4 text-xs text-zinc-300">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          disabled={!canEdit}
                          checked={pageForm.showInHeader}
                          onChange={(e) => setPageForm({ ...pageForm, showInHeader: e.target.checked })}
                        />
                        Tampil di Header
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          disabled={!canEdit}
                          checked={pageForm.showInFooter}
                          onChange={(e) => setPageForm({ ...pageForm, showInFooter: e.target.checked })}
                        />
                        Tampil di Footer
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          disabled={!canEdit}
                          checked={pageForm.showInDashboard}
                          onChange={(e) => setPageForm({ ...pageForm, showInDashboard: e.target.checked })}
                        />
                        Tampil di Dashboard
                      </label>
                    </div>

                    {/* Component Blocks Builder */}
                    <div className="space-y-3 border-t border-white/10 pt-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                          Komponen Halaman ({pageForm.blocks.length})
                        </span>
                        {canEdit && (
                          <div className="flex gap-2">
                            {(["heading", "paragraph", "image", "button"] as const).map((bType) => (
                              <button
                                key={bType}
                                type="button"
                                onClick={() =>
                                  setPageForm({
                                    ...pageForm,
                                    blocks: [
                                      ...pageForm.blocks,
                                      { id: `blk-${Date.now()}`, type: bType, content: "" },
                                    ],
                                  })
                                }
                                className="border border-white/10 bg-black/50 px-2 py-1 text-[11px] text-zinc-300 hover:border-red-600/50"
                              >
                                + {bType}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {pageForm.blocks.map((blk, idx) => (
                        <div key={blk.id} className="space-y-2 border border-white/10 bg-[#08080C] p-3">
                          <div className="flex items-center justify-between text-[11px] font-mono text-red-400">
                            <span>{blk.type.toUpperCase()}</span>
                            {canEdit && (
                              <button
                                type="button"
                                onClick={() =>
                                  setPageForm({
                                    ...pageForm,
                                    blocks: pageForm.blocks.filter((_, i) => i !== idx),
                                  })
                                }
                                className="text-zinc-500 hover:text-red-400"
                              >
                                Hapus
                              </button>
                            )}
                          </div>
                          {(blk.type === "heading" || blk.type === "paragraph" || blk.type === "section") && (
                            <textarea
                              rows={2}
                              disabled={!canEdit}
                              value={blk.content ?? ""}
                              onChange={(e) => {
                                const next = [...pageForm.blocks];
                                next[idx] = { ...blk, content: e.target.value };
                                setPageForm({ ...pageForm, blocks: next });
                              }}
                              className="w-full border border-white/10 bg-black px-2.5 py-1.5 text-xs text-white"
                            />
                          )}
                          {(blk.type === "image" || blk.type === "video") && (
                            <input
                              type="text"
                              disabled={!canEdit}
                              placeholder="URL media dari Media Library"
                              value={blk.mediaUrl ?? ""}
                              onChange={(e) => {
                                const next = [...pageForm.blocks];
                                next[idx] = { ...blk, mediaUrl: e.target.value };
                                setPageForm({ ...pageForm, blocks: next });
                              }}
                              className="w-full border border-white/10 bg-black px-2.5 py-1.5 text-xs text-white"
                            />
                          )}
                          {blk.type === "button" && (
                            <div className="grid gap-2 sm:grid-cols-2">
                              <input
                                type="text"
                                disabled={!canEdit}
                                placeholder="Label tombol"
                                value={blk.buttonLabel ?? ""}
                                onChange={(e) => {
                                  const next = [...pageForm.blocks];
                                  next[idx] = { ...blk, buttonLabel: e.target.value };
                                  setPageForm({ ...pageForm, blocks: next });
                                }}
                                className="border border-white/10 bg-black px-2.5 py-1.5 text-xs text-white"
                              />
                              <input
                                type="text"
                                disabled={!canEdit}
                                placeholder="URL tujuan"
                                value={blk.buttonUrl ?? ""}
                                onChange={(e) => {
                                  const next = [...pageForm.blocks];
                                  next[idx] = { ...blk, buttonUrl: e.target.value };
                                  setPageForm({ ...pageForm, blocks: next });
                                }}
                                className="border border-white/10 bg-black px-2.5 py-1.5 text-xs text-white"
                              />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {isSuperAdmin && (
                      <div className="border-t border-white/10 pt-4">
                        <label className="mb-1 block text-xs text-amber-400">
                          HTML Custom Terisolasi (Super Admin Only — disanitasi &amp; sandboxed)
                        </label>
                        <textarea
                          rows={3}
                          value={pageForm.customHtml}
                          onChange={(e) => setPageForm({ ...pageForm, customHtml: e.target.value })}
                          placeholder="<section><h2>Konten Aman</h2></section>"
                          className="w-full border border-white/10 bg-[#060608] px-3 py-2 font-mono text-xs text-white"
                        />
                      </div>
                    )}

                    {canEdit && (
                      <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex items-center gap-2 bg-red-600 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-red-500 disabled:opacity-50"
                      >
                        {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                        Simpan Halaman
                      </button>
                    )}
                  </form>
                </div>
              )}

              {/* 3. HOMEPAGE / HERO */}
              {section === "homepage" && siteForm && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!canEdit) return;
                    apiMutate("/api/admin/settings", "PUT", siteForm, "Pengaturan homepage disimpan.");
                  }}
                  className="space-y-5 border border-white/10 bg-[#0D0D12] p-6"
                >
                  <h2 className="text-sm font-bold tracking-wider text-white uppercase">
                    Pengaturan Homepage &amp; Hero Video
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Nama Situs</label>
                      <input
                        required
                        disabled={!canEdit}
                        value={siteForm.siteName}
                        onChange={(e) => setSiteForm({ ...siteForm, siteName: e.target.value })}
                        className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Hero Label</label>
                      <input
                        required
                        disabled={!canEdit}
                        value={siteForm.heroLabel}
                        onChange={(e) => setSiteForm({ ...siteForm, heroLabel: e.target.value })}
                        className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs text-zinc-400">Hero Headline</label>
                      <input
                        required
                        disabled={!canEdit}
                        value={siteForm.heroHeadline}
                        onChange={(e) => setSiteForm({ ...siteForm, heroHeadline: e.target.value })}
                        className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs text-zinc-400">Hero Description</label>
                      <textarea
                        rows={3}
                        required
                        disabled={!canEdit}
                        value={siteForm.heroDescription}
                        onChange={(e) => setSiteForm({ ...siteForm, heroDescription: e.target.value })}
                        className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Hero Video URL (MP4/WEBM)</label>
                      <input
                        disabled={!canEdit}
                        value={siteForm.heroVideoUrl ?? ""}
                        onChange={(e) => setSiteForm({ ...siteForm, heroVideoUrl: e.target.value })}
                        placeholder="Salin URL dari Media Library"
                        className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Hero Poster Fallback URL</label>
                      <input
                        disabled={!canEdit}
                        value={siteForm.heroPosterUrl ?? ""}
                        onChange={(e) => setSiteForm({ ...siteForm, heroPosterUrl: e.target.value })}
                        className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Logo PekanCommunity URL</label>
                      <input
                        disabled={!canEdit}
                        value={siteForm.logoUrl ?? ""}
                        onChange={(e) => setSiteForm({ ...siteForm, logoUrl: e.target.value })}
                        className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Footer Text</label>
                      <input
                        required
                        disabled={!canEdit}
                        value={siteForm.footerText}
                        onChange={(e) => setSiteForm({ ...siteForm, footerText: e.target.value })}
                        className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white"
                      />
                    </div>
                  </div>
                  {canEdit && (
                    <button
                      type="submit"
                      disabled={saving}
                      className="bg-red-600 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-red-500 disabled:opacity-50"
                    >
                      Simpan Pengaturan
                    </button>
                  )}
                </form>
              )}

              {/* 4. MEDIA LIBRARY */}
              {section === "media" && (
                <div className="space-y-6">
                  {canEdit && (
                    <form
                      onSubmit={handleUploadMedia}
                      className="flex flex-col gap-4 border border-white/10 bg-[#0D0D12] p-6 sm:flex-row sm:items-end"
                    >
                      <div className="flex-1">
                        <label className="mb-1 block text-xs text-zinc-400">File (JPG, PNG, WEBP, MP4, WEBM)</label>
                        <input
                          type="file"
                          required
                          accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
                          onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)}
                          className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-xs text-zinc-300"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-zinc-400">Judul Media</label>
                        <input
                          type="text"
                          value={uploadTitle}
                          onChange={(e) => setUploadTitle(e.target.value)}
                          placeholder="Opsional"
                          className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-zinc-400">Kategori</label>
                        <select
                          value={uploadKind}
                          onChange={(e) => setUploadKind(e.target.value as typeof uploadKind)}
                          className="border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white"
                        >
                          <option value="IMAGE">Image</option>
                          <option value="LOGO">Logo / Badge</option>
                          <option value="VIDEO">Video</option>
                        </select>
                      </div>
                      <button
                        type="submit"
                        disabled={saving || !uploadFile}
                        className="inline-flex items-center gap-2 bg-red-600 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-red-500 disabled:opacity-50"
                      >
                        <Upload className="h-3.5 w-3.5" /> Upload
                      </button>
                    </form>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {data.mediaAssets.map((asset) => (
                      <div key={asset.id} className="border border-white/10 bg-[#0D0D12] p-4">
                        <div className="aspect-video overflow-hidden bg-black">
                          {asset.kind === "VIDEO" ? (
                            <video src={asset.url} controls className="h-full w-full object-cover" />
                          ) : (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={asset.url} alt={asset.title} className="h-full w-full object-cover" />
                          )}
                        </div>
                        <p className="mt-3 truncate text-sm font-medium text-white">{asset.title}</p>
                        <p className="font-mono text-[10px] text-zinc-500">
                          {asset.kind} • {Math.round(asset.sizeBytes / 1024)} KB
                        </p>
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(asset.url);
                              notify("success", "URL media disalin ke clipboard.");
                            }}
                            className="inline-flex items-center gap-1 border border-white/10 px-2.5 py-1 text-xs text-zinc-300 hover:text-white"
                          >
                            <Copy className="h-3 w-3" /> Salin URL
                          </button>
                          {canEdit && (
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`Hapus media "${asset.title}"?`)) {
                                  apiMutate(`/api/admin/media?id=${asset.id}`, "DELETE", undefined, "Media dihapus.");
                                }
                              }}
                              className="p-1 text-zinc-500 hover:text-red-400"
                              aria-label="Hapus media"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 5. ORGANIZATIONS & CLANS */}
              {section === "organizations" && (
                <div className="space-y-8">
                  {data.organizations.map((org) => (
                    <form
                      key={org.id}
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!canEdit) return;
                        const fd = new FormData(e.currentTarget);
                        apiMutate(
                          `/api/admin/organizations/${org.id}`,
                          "PUT",
                          {
                            name: fd.get("name"),
                            displayTitle: fd.get("displayTitle"),
                            subtitle: fd.get("subtitle"),
                            description: fd.get("description"),
                            logoUrl: fd.get("logoUrl"),
                            heroMediaUrl: fd.get("heroMediaUrl"),
                            heroMediaType: fd.get("heroMediaType"),
                            isPublished: fd.get("isPublished") === "on",
                          },
                          `Organisasi ${org.name} diperbarui.`
                        );
                      }}
                      className="space-y-4 border border-white/10 bg-[#0D0D12] p-6"
                    >
                      <h2 className="text-sm font-bold tracking-wider text-red-400 uppercase">
                        {org.name} (/organizations/{org.slug})
                      </h2>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <input name="name" defaultValue={org.name} disabled={!canEdit} className="border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white" />
                        <input name="displayTitle" defaultValue={org.displayTitle} disabled={!canEdit} className="border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white" />
                        <input name="logoUrl" defaultValue={org.logoUrl ?? ""} placeholder="Logo URL" disabled={!canEdit} className="border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white" />
                        <input name="heroMediaUrl" defaultValue={org.heroMediaUrl ?? ""} placeholder="Hero Image/Video URL" disabled={!canEdit} className="border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white" />
                        <select name="heroMediaType" defaultValue={org.heroMediaType} disabled={!canEdit} className="border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white">
                          <option value="image">Image</option>
                          <option value="video">Video</option>
                        </select>
                        <label className="flex items-center gap-2 text-xs text-zinc-300">
                          <input type="checkbox" name="isPublished" defaultChecked={org.isPublished} disabled={!canEdit} />
                          Dipublikasikan
                        </label>
                      </div>
                      <input name="subtitle" defaultValue={org.subtitle} disabled={!canEdit} className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white" />
                      <textarea name="description" rows={2} defaultValue={org.description} disabled={!canEdit} className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white" />
                      {canEdit && (
                        <button type="submit" className="bg-red-600 px-4 py-2 text-xs font-semibold uppercase text-white">
                          Simpan {org.name}
                        </button>
                      )}
                    </form>
                  ))}

                  <div className="space-y-4 border border-white/10 bg-[#0D0D12] p-6">
                    <h3 className="text-sm font-bold tracking-wider text-white uppercase">
                      Clan Badges — DarkLights (Ryuvaries, Shavarah, Migra Anggles)
                    </h3>
                    <div className="grid gap-4 md:grid-cols-3">
                      {data.clans.map((clan) => (
                        <form
                          key={clan.id}
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!canEdit) return;
                            const fd = new FormData(e.currentTarget);
                            apiMutate(
                              `/api/admin/clans/${clan.id}`,
                              "PUT",
                              {
                                organizationId: clan.organizationId,
                                slug: clan.slug,
                                name: fd.get("name"),
                                description: fd.get("description"),
                                logoUrl: fd.get("logoUrl"),
                                accentColor: fd.get("accentColor"),
                                isActive: fd.get("isActive") === "on",
                                sortOrder: clan.sortOrder,
                              },
                              `Clan ${clan.name} diperbarui.`
                            );
                          }}
                          className="space-y-3 border border-white/10 bg-[#08080C] p-4"
                        >
                          <input name="name" defaultValue={clan.name} disabled={!canEdit} className="w-full border border-white/10 bg-black px-2.5 py-1.5 text-sm font-semibold text-white" />
                          <input name="logoUrl" defaultValue={clan.logoUrl ?? ""} placeholder="Logo Clan URL" disabled={!canEdit} className="w-full border border-white/10 bg-black px-2.5 py-1.5 text-xs text-white" />
                          <input name="accentColor" defaultValue={clan.accentColor} disabled={!canEdit} className="w-full border border-white/10 bg-black px-2.5 py-1.5 font-mono text-xs text-white" />
                          <textarea name="description" rows={2} defaultValue={clan.description ?? ""} disabled={!canEdit} className="w-full border border-white/10 bg-black px-2.5 py-1.5 text-xs text-white" />
                          <label className="flex items-center gap-2 text-xs text-zinc-300">
                            <input type="checkbox" name="isActive" defaultChecked={clan.isActive} disabled={!canEdit} />
                            Aktif
                          </label>
                          {canEdit && (
                            <button type="submit" className="w-full bg-red-600 py-1.5 text-xs font-semibold uppercase text-white">
                              Simpan Clan
                            </button>
                          )}
                        </form>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 6. MEMBERS */}
              {section === "members" && (
                <div className="grid gap-6 lg:grid-cols-12">
                  {canEdit && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const ok = await apiMutate(
                          "/api/admin/members",
                          "POST",
                          {
                            ...memberForm,
                            clanId: selectedMemberOrg?.hasClans ? memberForm.clanId || null : null,
                          },
                          "Anggota ditambahkan."
                        );
                        if (ok) {
                          setMemberForm((prev) => ({
                            ...prev,
                            displayName: "",
                            roleTitle: "",
                            bio: "",
                            avatarUrl: "",
                          }));
                        }
                      }}
                      className="space-y-3 border border-white/10 bg-[#0D0D12] p-5 lg:col-span-5"
                    >
                      <h2 className="text-sm font-bold tracking-wider text-white uppercase">
                        Tambah Anggota
                      </h2>
                      <select
                        value={memberForm.organizationId}
                        onChange={(e) => setMemberForm({ ...memberForm, organizationId: e.target.value, clanId: "" })}
                        className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white"
                      >
                        {data.organizations.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.name}
                          </option>
                        ))}
                      </select>

                      {selectedMemberOrg?.hasClans && (
                        <select
                          value={memberForm.clanId}
                          onChange={(e) => setMemberForm({ ...memberForm, clanId: e.target.value })}
                          className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white"
                        >
                          <option value="">Unassigned (Tanpa Clan)</option>
                          {data.clans
                            .filter((c) => c.organizationId === selectedMemberOrg.id)
                            .map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                        </select>
                      )}

                      <input
                        required
                        placeholder="Nama Tampilan"
                        value={memberForm.displayName}
                        onChange={(e) => setMemberForm({ ...memberForm, displayName: e.target.value })}
                        className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white"
                      />
                      <input
                        required
                        placeholder="Jabatan / Role"
                        value={memberForm.roleTitle}
                        onChange={(e) => setMemberForm({ ...memberForm, roleTitle: e.target.value })}
                        className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white"
                      />
                      <input
                        placeholder="URL Foto Profil (dari Media Library)"
                        value={memberForm.avatarUrl}
                        onChange={(e) => setMemberForm({ ...memberForm, avatarUrl: e.target.value })}
                        className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white"
                      />
                      <textarea
                        rows={2}
                        placeholder="Bio singkat"
                        value={memberForm.bio}
                        onChange={(e) => setMemberForm({ ...memberForm, bio: e.target.value })}
                        className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white"
                      />
                      <button type="submit" disabled={saving} className="w-full bg-red-600 py-2.5 text-xs font-semibold uppercase text-white">
                        Tambah Anggota
                      </button>
                    </form>
                  )}

                  <div className="space-y-2 lg:col-span-7">
                    {data.members.map((m) => (
                      <div key={m.id} className="flex items-center justify-between border border-white/10 bg-[#0D0D12] p-4">
                        <div>
                          <p className="text-sm font-semibold text-white">{m.displayName}</p>
                          <p className="text-xs text-zinc-400">
                            {m.roleTitle} • {m.organization.name}
                            {m.clan ? ` • ${m.clan.name}` : ""}
                          </p>
                        </div>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Hapus anggota "${m.displayName}"?`)) {
                                apiMutate(`/api/admin/members/${m.id}`, "DELETE", undefined, "Anggota dihapus.");
                              }
                            }}
                            className="p-1.5 text-zinc-500 hover:text-red-400"
                            aria-label="Hapus anggota"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 7. ACTIVITIES */}
              {section === "activities" && (
                <div className="grid gap-6 lg:grid-cols-12">
                  {canEdit && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const ok = await apiMutate("/api/admin/activities", "POST", activityForm, "Aktivitas ditambahkan.");
                        if (ok) {
                          setActivityForm((prev) => ({ ...prev, title: "", slug: "", summary: "", coverUrl: "" }));
                        }
                      }}
                      className="space-y-3 border border-white/10 bg-[#0D0D12] p-5 lg:col-span-5"
                    >
                      <h2 className="text-sm font-bold tracking-wider text-white uppercase">
                        Tambah Aktivitas
                      </h2>
                      <select
                        value={activityForm.organizationId}
                        onChange={(e) => setActivityForm({ ...activityForm, organizationId: e.target.value })}
                        className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white"
                      >
                        {data.organizations.map((o) => (
                          <option key={o.id} value={o.id}>{o.name}</option>
                        ))}
                      </select>
                      <input
                        required
                        placeholder="Judul Aktivitas"
                        value={activityForm.title}
                        onChange={(e) => setActivityForm({ ...activityForm, title: e.target.value })}
                        className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white"
                      />
                      <input
                        required
                        placeholder="slug-aktivitas"
                        value={activityForm.slug}
                        onChange={(e) => setActivityForm({ ...activityForm, slug: e.target.value.toLowerCase() })}
                        className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white"
                      />
                      <input
                        placeholder="Kategori (Gathering, Editorial, Alliance)"
                        value={activityForm.category}
                        onChange={(e) => setActivityForm({ ...activityForm, category: e.target.value })}
                        className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white"
                      />
                      <input
                        placeholder="URL Cover Image"
                        value={activityForm.coverUrl}
                        onChange={(e) => setActivityForm({ ...activityForm, coverUrl: e.target.value })}
                        className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white"
                      />
                      <textarea
                        required
                        rows={3}
                        placeholder="Ringkasan aktivitas"
                        value={activityForm.summary}
                        onChange={(e) => setActivityForm({ ...activityForm, summary: e.target.value })}
                        className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white"
                      />
                      <button type="submit" disabled={saving} className="w-full bg-red-600 py-2.5 text-xs font-semibold uppercase text-white">
                        Simpan Aktivitas
                      </button>
                    </form>
                  )}

                  <div className="space-y-2 lg:col-span-7">
                    {data.activities.map((a) => (
                      <div key={a.id} className="flex items-center justify-between border border-white/10 bg-[#0D0D12] p-4">
                        <div>
                          <p className="text-sm font-semibold text-white">{a.title}</p>
                          <p className="text-xs text-zinc-400">
                            {a.organization.name} • {a.category} • {a.status}
                          </p>
                        </div>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Hapus aktivitas "${a.title}"?`)) {
                                apiMutate(`/api/admin/activities/${a.id}`, "DELETE", undefined, "Aktivitas dihapus.");
                              }
                            }}
                            className="p-1.5 text-zinc-500 hover:text-red-400"
                            aria-label="Hapus aktivitas"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 8. NAVIGATION */}
              {section === "navigation" && (
                <div className="grid gap-6 lg:grid-cols-12">
                  {canEdit && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const ok = await apiMutate("/api/admin/navigation", "POST", navForm, "Navigasi ditambahkan.");
                        if (ok) setNavForm({ label: "", href: "", placement: "HEADER", isExternal: false, sortOrder: 10 });
                      }}
                      className="space-y-3 border border-white/10 bg-[#0D0D12] p-5 lg:col-span-5"
                    >
                      <h2 className="text-sm font-bold tracking-wider text-white uppercase">
                        Tambah Tombol / Navigasi
                      </h2>
                      <input required placeholder="Label" value={navForm.label} onChange={(e) => setNavForm({ ...navForm, label: e.target.value })} className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white" />
                      <input required placeholder="URL (/p/panduan atau https://...)" value={navForm.href} onChange={(e) => setNavForm({ ...navForm, href: e.target.value })} className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white" />
                      <select value={navForm.placement} onChange={(e) => setNavForm({ ...navForm, placement: e.target.value as typeof navForm.placement })} className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white">
                        <option value="HEADER">Header</option>
                        <option value="FOOTER">Footer</option>
                        <option value="DASHBOARD">Dashboard</option>
                      </select>
                      <button type="submit" disabled={saving} className="w-full bg-red-600 py-2.5 text-xs font-semibold uppercase text-white">
                        Tambah Navigasi
                      </button>
                    </form>
                  )}
                  <div className="space-y-2 lg:col-span-7">
                    {data.navItems.map((n) => (
                      <div key={n.id} className="flex items-center justify-between border border-white/10 bg-[#0D0D12] p-4">
                        <div>
                          <p className="text-sm font-semibold text-white">{n.label}</p>
                          <p className="font-mono text-xs text-zinc-400">{n.placement} • {n.href}</p>
                        </div>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => apiMutate(`/api/admin/navigation?id=${n.id}`, "DELETE", undefined, "Navigasi dihapus.")}
                            className="p-1.5 text-zinc-500 hover:text-red-400"
                            aria-label="Hapus navigasi"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 9. AI BOT SETTINGS */}
              {section === "ai" && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!canEdit) return;
                    apiMutate("/api/admin/ai-settings", "PUT", aiForm, "Pengaturan DarkLights AI disimpan.");
                  }}
                  className="space-y-4 border border-white/10 bg-[#0D0D12] p-6"
                >
                  <h2 className="text-sm font-bold tracking-wider text-white uppercase">
                    DarkLights AI Bot Settings
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Nama Bot</label>
                      <input required disabled={!canEdit} value={aiForm.botName} onChange={(e) => setAiForm({ ...aiForm, botName: e.target.value })} className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white" />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Avatar URL</label>
                      <input disabled={!canEdit} value={aiForm.avatarUrl} onChange={(e) => setAiForm({ ...aiForm, avatarUrl: e.target.value })} className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white" />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Batas Panjang Pesan</label>
                      <input type="number" min={50} max={2000} disabled={!canEdit} value={aiForm.maxMessageLength} onChange={(e) => setAiForm({ ...aiForm, maxMessageLength: Number(e.target.value) })} className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white" />
                    </div>
                    <label className="flex items-center gap-2 pt-5 text-xs text-zinc-300">
                      <input type="checkbox" disabled={!canEdit} checked={aiForm.isEnabled} onChange={(e) => setAiForm({ ...aiForm, isEnabled: e.target.checked })} />
                      Aktifkan DarkLights AI
                    </label>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-zinc-400">Pesan Sambutan</label>
                    <textarea rows={2} required disabled={!canEdit} value={aiForm.welcomeMessage} onChange={(e) => setAiForm({ ...aiForm, welcomeMessage: e.target.value })} className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-zinc-400">Instruksi Dasar (System Prompt)</label>
                    <textarea rows={4} required disabled={!canEdit} value={aiForm.systemPrompt} onChange={(e) => setAiForm({ ...aiForm, systemPrompt: e.target.value })} className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white" />
                  </div>
                  {canEdit && (
                    <button type="submit" disabled={saving} className="bg-red-600 px-5 py-2.5 text-xs font-semibold uppercase text-white">
                      Simpan Pengaturan AI
                    </button>
                  )}
                </form>
              )}

              {/* 10. ADMIN USERS (SUPER_ADMIN) */}
              {section === "users" && isSuperAdmin && (
                <div className="grid gap-6 lg:grid-cols-12">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const ok = await apiMutate("/api/admin/users", "POST", newUserForm, "Admin user dibuat.");
                      if (ok) setNewUserForm({ email: "", name: "", password: "", role: "EDITOR" });
                    }}
                    className="space-y-3 border border-white/10 bg-[#0D0D12] p-5 lg:col-span-5"
                  >
                    <h2 className="text-sm font-bold tracking-wider text-white uppercase">
                      Tambah Admin User
                    </h2>
                    <input required type="email" placeholder="Email" value={newUserForm.email} onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })} className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white" />
                    <input required placeholder="Nama" value={newUserForm.name} onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })} className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white" />
                    <input required type="password" placeholder="Password (min 10, huruf besar + angka)" value={newUserForm.password} onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })} className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white" />
                    <select value={newUserForm.role} onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value as AdminRole })} className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white">
                      <option value="EDITOR">EDITOR</option>
                      <option value="VIEWER">VIEWER</option>
                      <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                    </select>
                    <button type="submit" disabled={saving} className="w-full bg-red-600 py-2.5 text-xs font-semibold uppercase text-white">
                      Buat Admin
                    </button>
                  </form>
                  <div className="space-y-2 lg:col-span-7">
                    {data.adminUsers.map((u) => (
                      <div key={u.id} className="flex items-center justify-between border border-white/10 bg-[#0D0D12] p-4">
                        <div>
                          <p className="text-sm font-semibold text-white">{u.name} ({u.role})</p>
                          <p className="text-xs text-zinc-400">{u.email} • {u.isActive ? "Aktif" : "Nonaktif"}</p>
                        </div>
                        {u.id !== initialAdmin.userId && (
                          <button
                            type="button"
                            onClick={() => apiMutate("/api/admin/users", "PATCH", { userId: u.id, isActive: !u.isActive }, "Status admin diperbarui.")}
                            className="border border-white/10 px-3 py-1 text-xs text-zinc-300 hover:text-white"
                          >
                            {u.isActive ? "Nonaktifkan" : "Aktifkan"}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 11. AUDIT LOGS */}
              {section === "audit" && (
                <div className="border border-white/10 bg-[#0D0D12] p-6">
                  <h2 className="mb-4 text-sm font-bold tracking-wider text-white uppercase">
                    Audit Logs ({data.auditLogs.length})
                  </h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-white/10 text-zinc-500 uppercase">
                        <tr>
                          <th className="py-2 pr-4">Waktu</th>
                          <th className="py-2 pr-4">Aktor</th>
                          <th className="py-2 pr-4">Aksi</th>
                          <th className="py-2 pr-4">Ringkasan</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {data.auditLogs.map((log) => (
                          <tr key={log.id}>
                            <td className="py-2.5 pr-4 whitespace-nowrap text-zinc-500">
                              {new Date(log.createdAt).toLocaleString("id-ID")}
                            </td>
                            <td className="py-2.5 pr-4 text-zinc-300">{log.actorEmail || "system"}</td>
                            <td className="py-2.5 pr-4 font-mono text-red-400">{log.action}</td>
                            <td className="py-2.5 pr-4 text-zinc-300">{log.summary}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 12. SECURITY SETTINGS */}
              {section === "security" && isSuperAdmin && siteForm && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    apiMutate("/api/admin/settings", "PUT", siteForm, "Pengaturan keamanan diperbarui.");
                  }}
                  className="space-y-4 border border-white/10 bg-[#0D0D12] p-6"
                >
                  <h2 className="text-sm font-bold tracking-wider text-white uppercase">
                    Security Settings (Super Admin)
                  </h2>
                  <label className="flex items-center gap-2.5 text-sm text-zinc-200">
                    <input
                      type="checkbox"
                      checked={siteForm.ctrlPEnabled}
                      onChange={(e) => setSiteForm({ ...siteForm, ctrlPEnabled: e.target.checked })}
                    />
                    Aktifkan shortcut Ctrl + P untuk modal login admin
                  </label>
                  <div className="max-w-xs">
                    <label className="mb-1 block text-xs text-zinc-400">Durasi Sesi Admin (Jam)</label>
                    <input
                      type="number"
                      min={1}
                      max={168}
                      value={siteForm.sessionTtlHours}
                      onChange={(e) => setSiteForm({ ...siteForm, sessionTtlHours: Number(e.target.value) })}
                      className="w-full border border-white/10 bg-[#060608] px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <button type="submit" disabled={saving} className="bg-red-600 px-5 py-2.5 text-xs font-semibold uppercase text-white">
                    Simpan Keamanan
                  </button>
                </form>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

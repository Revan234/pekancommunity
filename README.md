# PekanCommunity Web Platform

Platform web multi-halaman untuk jaringan komunitas **PekanCommunity** (Pekanbaru, Indonesia), mencakup dashboard utama, **DarkLights — The Yakuzami Organizations** (dengan 3 clan: Ryuvaries, Shavarah, Migra Anggles + DarkLights AI), aliansi **Brother Till Death**, serta **Admin CMS** lengkap dengan Page Manager dan RBAC.

## Arsitektur & Teknologi

- **Framework**: Next.js 16 (App Router) + TypeScript
- **Styling**: Tailwind CSS v4 (tema dark/obsidian + aksen crimson)
- **Database & ORM**: PostgreSQL (Neon / Supabase) + Prisma ORM (`prisma/schema.prisma`)
- **Validasi**: Zod (server-side validation)
- **Autentikasi**: Session berbasis database (`AdminSession`) + cookie `HttpOnly`, `SameSite=Lax`, `Secure` (production) dengan tanda tangan HMAC-SHA256 & hashing password `bcryptjs`
- **Media Storage**: Vercel Blob (`@vercel/blob`) untuk production, dengan fallback lokal `public/uploads/` saat mode development
- **AI Assistant**: Route server-side `/api/ai/darklights` dengan rate limiting dan fallback aman

## Struktur Proyek

```text
├── prisma/
│   ├── schema.prisma          # Skema PostgreSQL & relasi data
│   └── seed.ts                # Data awal (Super Admin, SiteSetting, Orgs, Clans, Sample)
├── src/
│   ├── app/
│   │   ├── page.tsx                              # Dashboard Publik PekanCommunity
│   │   ├── organizations/darklights/page.tsx     # DarkLights / The Yakuzami Organizations
│   │   ├── organizations/brother-till-death/page.tsx # Brother Till Death (tanpa clan badge)
│   │   ├── p/[slug]/page.tsx                     # Halaman Dinamis dari Page Manager
│   │   ├── admin/login/page.tsx                  # Halaman Login Admin
│   │   ├── admin/page.tsx                        # Admin Dashboard CMS
│   │   └── api/                                  # Auth, Admin CRUD, Media Upload, DarkLights AI
│   ├── components/
│   │   ├── PublicHeader.tsx & PublicFooter.tsx
│   │   ├── CtrlPAdminShortcut.tsx                # Shortcut Ctrl+P (membuka modal login)
│   │   ├── MemberDirectory.tsx
│   │   ├── DarkLightsAiChat.tsx
│   │   ├── PageBlockRenderer.tsx                 # Page builder + sandboxed custom HTML
│   │   └── admin/                                # AdminDashboardClient & AdminCommandPalette
│   └── lib/                                      # auth, prisma, rbac, rate-limit, sanitize, validation
├── .env.example
├── SECURITY.md
└── README.md
```

## Instalasi Lokal

1. **Salin file environment**
   ```bash
   cp .env.example .env
   ```
   Isi `DATABASE_URL` (PostgreSQL dari Neon/Supabase/lokal), `AUTH_SECRET` (minimal 32 karakter acak, misal `openssl rand -hex 32`), serta opsional `AI_API_KEY` dan `BLOB_READ_WRITE_TOKEN`.

2. **Install dependensi**
   ```bash
   npm install
   ```

3. **Jalankan migrasi database & seed**
   ```bash
   npx prisma migrate dev --name init
   npm run db:seed
   ```
   > **Penting**: Segera ubah password akun Super Admin default setelah login pertama kali.

4. **Jalankan server development**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000`. Tekan `Ctrl + P` di halaman publik atau buka `/admin/login` untuk masuk ke Admin Dashboard.

## Pengujian Build Production

```bash
npm run build
npm run start
```

## Panduan Deployment ke Vercel

1. Push repository ke GitHub/GitLab/Bitbucket.
2. Buat proyek baru di **Vercel** dan hubungkan repository.
3. Hubungkan database PostgreSQL (Neon atau Supabase) dan **Vercel Blob** di tab *Storage*.
4. Tambahkan **Environment Variables** di Vercel Project Settings:
   - `DATABASE_URL`
   - `AUTH_SECRET` (acak 64 hex karakter)
   - `APP_URL` (contoh: `https://pekancommunity.vercel.app`)
   - `BLOB_READ_WRITE_TOKEN`
   - `AI_API_KEY`, `AI_API_BASE_URL`, `AI_MODEL` (opsional untuk DarkLights AI)
5. Jalankan migrasi ke database production sebelum/saat deploy:
   ```bash
   npx prisma migrate deploy
   npm run db:seed
   ```
6. Deploy dan verifikasi seluruh halaman publik, login admin (`/admin/login`), shortcut `Ctrl + P`, serta upload media.

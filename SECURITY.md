# Security Documentation — PekanCommunity

Dokumen ini menjelaskan kontrol keamanan yang diterapkan pada platform **PekanCommunity**, risiko yang dimitigasi, dan prosedur deployment aman ke Vercel.

## 1. Autentikasi & Manajemen Sesi

- **Hashing Password**: Password admin di-hash menggunakan `bcryptjs` (cost factor `12`). Tidak ada password plaintext atau backdoor.
- **Session Server-Side**: Sesi disimpan di tabel `admin_sessions` dengan `tokenHash` (SHA-256). Cookie `pc_admin_session` ditandatangani dengan HMAC-SHA256 (`AUTH_SECRET`) dan dikonfigurasi `HttpOnly`, `SameSite=Lax`, serta `Secure` pada mode production.
- **Pencabutan Sesi**: Logout mencabut sesi di database (`revokedAt`). Menonaktifkan user di Admin Users juga mencabut seluruh sesi aktif user tersebut.
- **Shortcut `Ctrl + P`**: Hanya membuka modal login/autentikasi. Shortcut tidak pernah melewati pemeriksaan autentikasi dan otomatis nonaktif ketika fokus pengguna berada di `input`, `textarea`, `select`, atau `contentEditable`.

## 2. Authorization / RBAC

Setiap endpoint `/api/admin/*` dan halaman `/admin` memeriksa sesi dan role di **server-side** (`requireAdminApi`):

- **SUPER_ADMIN**: Akses penuh termasuk manajemen Admin Users, Security Settings, dan blok HTML custom terisolasi.
- **EDITOR**: Dapat mengelola halaman, homepage, media, organisasi, clan, anggota, aktivitas, navigasi, dan pengaturan AI.
- **VIEWER**: Hanya dapat melihat dashboard dan audit logs (mutasi ditolak dengan HTTP `403`).

## 3. Proteksi Input, XSS, CSRF, dan Upload

- **Validasi Server-Side**: Seluruh payload API divalidasi dengan `zod` (`src/lib/validation.ts`).
- **Custom HTML & XSS**: Page Manager mengutamakan komponen terdaftar (`PageBlockRenderer`). Blok HTML custom hanya dapat disimpan oleh `SUPER_ADMIN`, disanitasi dengan allowlist tag/atribut (`sanitizeCustomHtml`, menghapus `<script>`, `<iframe>`, `on*`, dan `javascript:`), lalu dirender di `<iframe sandbox="">` tanpa akses `allow-same-origin` atau `allow-scripts`.
- **SQL Injection**: Seluruh query menggunakan Prisma ORM (parameterized queries).
- **CSRF**: Mutasi API memeriksa kecocokan header `Origin` terhadap `Host` / `APP_URL` (`verifyCsrfOrigin`).
- **Upload Media (`/api/admin/media`)**:
  - Memerlukan autentikasi `EDITOR+` dan rate limit.
  - Allowlist MIME ketat (`image/jpeg`, `image/png`, `image/webp`, `image/gif`, `video/mp4`, `video/webm`).
  - Batas ukuran file: `10MB` untuk gambar, `50MB` untuk video.
  - Nama file diacak dengan `crypto.randomUUID()` untuk mencegah path traversal dan penimpaan file.
- **Rate Limiting**: Diterapkan pada `/api/auth/login`, `/api/admin/media`, dan `/api/ai/darklights`.

## 4. Security Headers & Secrets

- `next.config.ts` menerapkan `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, dan `Strict-Transport-Security`.
- API key AI (`AI_API_KEY`), `AUTH_SECRET`, `DATABASE_URL`, dan `BLOB_READ_WRITE_TOKEN` hanya dibaca di server-side dan tidak pernah dikirim ke browser.

## 5. Audit Log & Backup

- Login berhasil/gagal, logout, perubahan pengaturan situs, CRUD halaman/anggota/aktivitas, upload media, dan perubahan admin dicatat di tabel `audit_logs`.
- **Prosedur Backup**: Gunakan fitur automated point-in-time recovery (PITR) / snapshot pada layanan PostgreSQL (Neon/Supabase) serta ekspor berkala `pg_dump` sebelum menjalankan migrasi besar.

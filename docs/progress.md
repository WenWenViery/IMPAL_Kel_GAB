# Progress Log — InventarisAI

## Minggu 7 — Login, Register & Dashboard Flow
**Tanggal:** 26 Oktober 2025

### ✅ Fitur Selesai

- Setup Next.js + TypeScript + Tailwind CSS
- Koneksi PostgreSQL (database `inventarisasi`)
- Halaman Login (`/login`)
- Halaman Register (`/register`)
- Halaman Dashboard (`/dashboard`)
- API Endpoint:
  - `POST /api/auth/register`
  - `POST /api/auth/login`
  - `POST /api/auth/logout`
  - `GET /api/auth/me`
- Middleware proteksi route `/dashboard`
- Password hashing bcrypt + JWT HTTP-only cookie

### 🐛 Kendala & Solusi

1. **`database "inventarisai" does not exist`** → Nama database di pgAdmin ternyata `inventarisasi`
2. **`verifyToken doesn't exist`** → Pisahkan JWT helper (`lib/jwt.ts`) dari bcrypt (`lib/auth.ts`)
3. **Form register tidak submit** → Validasi HTML5, tambahkan `noValidate` + valid email

---

## Minggu 8 — Inventory Management (CRUD Barang)
**Tanggal:** 16 November 2025

### ✅ Fitur Selesai

- Halaman daftar barang (`/items`) dengan tabel, search, dan empty state
- Halaman tambah barang (`/items/new`)
- Halaman edit barang (`/items/[id]/edit`)
- API Endpoint:
  - `GET /api/items` — list semua barang
  - `POST /api/items` — tambah barang baru
  - `GET /api/items/[id]` — detail barang
  - `PUT /api/items/[id]` — update barang
  - `DELETE /api/items/[id]` — hapus barang
- Validasi dengan Zod (server-side)
- Konfirmasi modal untuk hapus barang

### 🐛 Kendala & Solusi

1. **`useParams()` error di Client Component** → Pisahkan page jadi Server Component + Client Component (`page.tsx` + `EditItemForm.tsx`)
2. **Folder `items/` salah tempat di dalam `dashboard/`** → Pindah ke `app/(dashboard)/items/`
3. **Folder `app/api/items/` salah tempat di dalam `auth/`** → Pindah ke `app/api/items/`
4. **API `[id]` return 405** → File `route.ts` kosong, perlu paste ulang dengan export GET/PUT/DELETE

---

## Minggu 9 — Pergerakan Stok & Riwayat
**Tanggal:** 19 November 2025

### ✅ Fitur Selesai

- **Tombol `+` / `−` seamless** di daftar barang untuk barang masuk/keluar
- Modal pergerakan stok dengan input Qty bertombol `+`/`−`, perhitungan Total & Kembalian otomatis
- **Atomic transaction** — stok dan riwayat tersimpan bersamaan, rollback jika gagal
- **Validasi stok** — barang keluar tidak bisa melebihi stok yang ada
- **Edit form readonly stok** — stok hanya bisa diubah lewat tombol +/− (lebih seamless)
- Halaman riwayat pergerakan (`/movements`) dengan:
  - Filter: Semua / Masuk / Keluar
  - Search: nama barang / kode / no. referensi
  - Stat cards: total transaksi, masuk, keluar, selisih nilai
- API Endpoint:
  - `POST /api/movements` — catat barang masuk/keluar (atomic)
  - `GET /api/movements` — list riwayat
  - `GET /api/movements/[id]` — detail pergerakan
- Update `middleware.ts` untuk proteksi `/movements` & `/items`

### 🐛 Kendala & Solusi

1. **`check_supplier_only_for_in` constraint** — constraint dari SKPL minggu lalu memblokir `in` tanpa supplier. Fix: ganti constraint menjadi `check_supplier_only_for_out` (supplier optional untuk MVP)
2. **Folder `stats/` salah tempat** — seharusnya di dalam `dashboard/`, dipindah dari `app/api/stats/` ke `app/api/dashboard/stats/`

---

## Minggu 10 — Statistik Dashboard, Struk PDF & Dark Mode
**Tanggal:** 26 November 2025

### ✅ Fitur Selesai

- **Dashboard statistik real-time** (bukan angka 0 lagi):
  - Total Barang (jenis) + total stok
  - Nilai Inventaris (Rp)
  - Peringatan Stok Rendah
  - Barang Masuk/Keluar Hari Ini
  - Panel Stok Rendah (list 5 barang)
  - Panel Aktivitas Terbaru (5 transaksi terakhir)
- API Endpoint:
  - `GET /api/dashboard/stats` — semua statistik dalam 1 request
- **Halaman detail pergerakan** (`/movements/[id]`) dengan tampilan struk
- **Tombol Cetak Struk** dengan `window.print()` → Save as PDF / Print fisik
- **CSS `@media print`** — hanya struk yang tercetak, ukuran 80mm thermal
- **Dark mode lengkap**:
  - Toggle 🌙/☀️ di navbar setiap halaman
  - Simpan preferensi di `localStorage`
  - Deteksi preferensi OS (light/dark)
  - Tidak ada flash of wrong theme (inline script di `<head>`)
  - Semua halaman support dark: login, register, dashboard, items, movements, detail struk
  - Login page sebelumnya terlewat — sudah diperbaiki

### 🐛 Kendala & Solusi

1. **`ThemeProvider` tidak wrap children** → semua `useTheme()` return default noop, tombol tidak berfungsi. Fix: wrap di `app/layout.tsx`
2. **`tailwind.config.ts` tanpa `darkMode: 'class'`** → Tailwind ignore class `dark`. Fix: tambahkan `darkMode: 'class'`
3. **Hydration error dari Dark Reader extension** → extension browser memodifikasi DOM sebelum React hydrate. Fix: whitelist `localhost` di Dark Reader atau test di Incognito
4. **Login page tidak ikut dark mode** → belum ada `dark:` classes. Fix: replace semua class dengan pola `dark:` prefix

---

## 📊 Status Keseluruhan

| Fitur | Status |
|---|---|
| Login + Register + Logout | ✅ Selesai |
| Dashboard real-time | ✅ Selesai |
| CRUD Barang | ✅ Selesai |
| Pergerakan Stok (in/out) | ✅ Selesai |
| Riwayat Pergerakan | ✅ Selesai |
| Cetak Struk PDF | ✅ Selesai |
| Dark Mode | ✅ Selesai |
| **AI OCR Nota (Gemini)** | ⏳ **Next** |
| Manajemen Supplier | ⏳ Planned |
| Manajemen Kategori | ⏳ Planned |
| Manajemen Lokasi Gudang | ⏳ Planned |

**Progress: ~75%** (semua fitur wajib nilai B selesai, tinggal fitur A: AI OCR)

---

## 🎯 Rencana Minggu Depan

- [ ] Implementasi AI OCR dengan Google Gemini 1.5 Flash
- [ ] Halaman scan nota (`/scan`)
- [ ] Endpoint `/api/ocr`
- [ ] Integrasi hasil OCR ke form pergerakan stok
- [ ] Manajemen supplier, kategori, dan lokasi gudang (bonus)
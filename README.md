# InventarisAI

Aplikasi pendataan inventaris barang dengan fitur AI OCR (Optical Character Recognition) untuk membaca nota secara otomatis.

## 📋 Deskripsi

InventarisAI dirancang untuk membantu UMKM, toko, dan gudang kecil dalam mengelola inventaris secara digital. Pengguna dapat mencatat barang masuk/keluar dengan tombol +/− yang seamless, mencetak struk dalam format PDF, dan melihat statistik real-time di dashboard.

## ✨ Fitur Utama

| Fitur | Status |
|---|:---:|
| Autentikasi (Register, Login, Logout) | ✅ |
| Dashboard dengan statistik real-time | ✅ |
| CRUD Barang (tambah, edit, hapus, cari) | ✅ |
| Pergerakan Stok (barang masuk/keluar) | ✅ |
| Tombol `+` / `−` seamless untuk transaksi | ✅ |
| Validasi stok otomatis | ✅ |
| Riwayat pergerakan stok (filter & search) | ✅ |
| Cetak struk PDF per transaksi | ✅ |
| Dark mode (persisten + deteksi OS) | ✅ |
| Peringatan stok rendah | ✅ |
| **AI OCR Nota (Gemini)** | ⏳ Planned |

## 🛠️ Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Bahasa:** TypeScript
- **Styling:** Tailwind CSS (dark mode support)
- **Database:** PostgreSQL 16+
- **Auth:** bcryptjs + jose (JWT HTTP-only cookie)
- **Validasi:** Zod (server-side)
- **AI (planned):** Google Gemini 1.5 Flash

## 🚀 Cara Menjalankan

### 1. Prasyarat

- Node.js 20+
- PostgreSQL 16+
- Browser modern (Chrome/Firefox/Edge/Safari)

### 2. Clone & Install

```bash
git clone https://github.com/WenWenViery/IMPAL_Kel_GAB.git
cd IMPAL_Kel_GAB
npm install
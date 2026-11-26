'use client';

import ThemeToggle from '@/components/ThemeToggle';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface User {
  email: string;
  fullName: string;
}

interface Stats {
  totalItems: number;
  totalStok: number;
  totalNilai: number;
  stokRendahCount: number;
  masukHariIni: number;
  keluarHariIni: number;
  totalTransaksi: number;
}

interface LowStockItem {
  id: string;
  kode_barang: string;
  nama_barang: string;
  satuan: string;
  stok: number;
  stok_min: number;
}

interface RecentMovement {
  id: string;
  tipe: 'in' | 'out';
  total: number;
  qty: number;
  nama_barang: string;
  kode_barang: string;
  satuan: string;
  created_at: string;
}

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [lowStock, setLowStock] = useState<LowStockItem[]>([]);
  const [recent, setRecent] = useState<RecentMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const loadData = async () => {
      try {
        // Fetch user
        const meRes = await fetch('/api/auth/me');
        if (meRes.status === 401) {
          router.push('/login');
          return;
        }
        const meData = await meRes.json();
        setUser(meData.user);

        // Fetch stats
        const statsRes = await fetch('/api/dashboard/stats');
        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats(statsData.stats);
          setLowStock(statsData.lowStockItems || []);
          setRecent(statsData.recentMovements || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [router]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  const formatRupiah = (n: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(n);

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <p className="text-gray-500 dark:text-gray-400 dark:text-gray-500">Memuat...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* NAVBAR */}
      <nav className="bg-white dark:bg-gray-800 shadow-sm px-6 py-4 flex justify-between items-center">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-sm font-bold">IA</span>
          </div>
          <span className="font-semibold text-gray-900 dark:text-gray-100">InventarisAI</span>
        </Link>

        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="text-sm text-gray-600 dark:text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:text-gray-100 font-medium">
            Dashboard
          </Link>
          <Link href="/items" className="text-sm text-gray-600 dark:text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:text-gray-100 font-medium">
            Barang
          </Link>
          <Link href="/movements" className="text-sm text-gray-600 dark:text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:text-gray-100 font-medium">
            Riwayat
          </Link>
          {user && (
            <span className="text-sm text-gray-600 dark:text-gray-400 dark:text-gray-500 border-l border-gray-300 dark:border-gray-700 pl-6">
              {user.fullName || user.email}
            </span>
          )}
          <button
            onClick={handleLogout}
            className="text-sm text-red-600 dark:text-red-400 hover:underline font-medium"
          >
            Logout
          </button>
        </div>
        <ThemeToggle />
      </nav>

      {/* MAIN */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Selamat datang{user?.fullName ? `, ${user.fullName}` : ''}! 👋
        </h1>
        <p className="text-gray-600 dark:text-gray-400 dark:text-gray-500 mb-8">Berikut ringkasan inventaris Anda hari ini.</p>

        {/* STAT CARDS — ROW 1 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500">Total Barang (Jenis)</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-1">
              {stats?.totalItems ?? 0}
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
              {stats?.totalStok ?? 0} total stok tersedia
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500">Nilai Inventaris</p>
            <p className="text-3xl font-bold text-blue-600 dark:text-blue-400 mt-1">
              {formatRupiah(stats?.totalNilai ?? 0)}
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
              {stats?.totalTransaksi ?? 0} transaksi tercatat
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500">Peringatan Stok Rendah</p>
            <p className={`text-3xl font-bold mt-1 ${
              (stats?.stokRendahCount ?? 0) > 0 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'
            }`}>
              {stats?.stokRendahCount ?? 0}
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
              {(stats?.stokRendahCount ?? 0) > 0
                ? 'Barang perlu segera di-restock'
                : 'Semua stok aman'}
            </p>
          </div>
        </div>

        {/* STAT CARDS — ROW 2 (Aktivitas Hari Ini) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500">Barang Masuk Hari Ini</p>
                <p className="text-3xl font-bold text-green-600 dark:text-green-400 mt-1">
                  {stats?.masukHariIni ?? 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center text-2xl">
                📥
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500">Barang Keluar Hari Ini</p>
                <p className="text-3xl font-bold text-red-600 dark:text-red-400 mt-1">
                  {stats?.keluarHariIni ?? 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center text-2xl">
                📤
              </div>
            </div>
          </div>
        </div>

        {/* 2 KOLOM: STOK RENDAH & AKTIVITAS TERBARU */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* STOK RENDAH */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">⚠️ Stok Rendah</h2>
              <Link href="/items" className="text-xs text-blue-600 dark:text-blue-400 hover:underline">
                Lihat semua
              </Link>
            </div>
            {lowStock.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500 py-6 text-center">
                ✅ Semua stok dalam kondisi aman
              </p>
            ) : (
              <div className="space-y-2">
                {lowStock.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700 last:border-0"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{item.nama_barang}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 dark:text-gray-500 font-mono">{item.kode_barang}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-red-600 dark:text-red-400">
                        {item.stok} / {item.stok_min}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 dark:text-gray-500">{item.satuan}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* AKTIVITAS TERBARU */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">🕒 Aktivitas Terbaru</h2>
              <Link href="/movements" className="text-xs text-blue-600 dark:text-blue-400 hover:underline">
                Lihat semua
              </Link>
            </div>
            {recent.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500 py-6 text-center">
                Belum ada aktivitas. Klik tombol +/− di halaman Barang.
              </p>
            ) : (
              <div className="space-y-2">
                {recent.map((m) => (
                  <div
                    key={m.id}
                    className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700 last:border-0"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-6 h-6 rounded text-xs font-bold flex items-center justify-center ${
                          m.tipe === 'in'
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                            : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                        }`}
                      >
                        {m.tipe === 'in' ? '+' : '−'}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{m.nama_barang}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 dark:text-gray-500">
                          {m.qty} {m.satuan} · {formatDate(m.created_at)}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs font-medium text-gray-700">
                      {formatRupiah(m.total)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* QUICK ACTIONS */}
        <div className="mt-8">
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">Aksi Cepat</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Link
              href="/items"
              className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-4 hover:border-blue-500 hover:bg-blue-50 dark:bg-blue-900/20 transition text-center"
            >
              <p className="text-2xl mb-2">📦</p>
              <p className="font-medium text-gray-900 dark:text-gray-100">Lihat Barang</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 dark:text-gray-500 mt-1">Kelola daftar inventaris</p>
            </Link>
            <Link
              href="/items/new"
              className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-4 hover:border-blue-500 hover:bg-blue-50 dark:bg-blue-900/20 transition text-center"
            >
              <p className="text-2xl mb-2">➕</p>
              <p className="font-medium text-gray-900 dark:text-gray-100">Tambah Barang</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 dark:text-gray-500 mt-1">Daftarkan barang baru</p>
            </Link>
            <Link
              href="/movements"
              className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-4 hover:border-blue-500 hover:bg-blue-50 dark:bg-blue-900/20 transition text-center"
            >
              <p className="text-2xl mb-2">📋</p>
              <p className="font-medium text-gray-900 dark:text-gray-100">Riwayat Pergerakan</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 dark:text-gray-500 mt-1">Lihat semua transaksi</p>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
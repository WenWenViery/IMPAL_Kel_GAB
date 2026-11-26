'use client';

import ThemeToggle from '@/components/ThemeToggle';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface Movement {
  id: string;
  tipe: 'in' | 'out';
  no_referensi: string | null;
  keterangan: string | null;
  total: number;
  bayar: number | null;
  kembalian: number | null;
  qty: number;
  harga: number;
  kode_barang: string;
  nama_barang: string;
  satuan: string;
  created_at: string;
}

export default function MovementsPage() {
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterTipe, setFilterTipe] = useState<'all' | 'in' | 'out'>('all');
  const [search, setSearch] = useState('');
  const router = useRouter();

  useEffect(() => {
    const fetchMovements = async () => {
      try {
        const res = await fetch('/api/movements');
        if (res.status === 401) {
          router.push('/login');
          return;
        }
        const data = await res.json();
        setMovements(data.movements || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMovements();
  }, [router]);

  const filteredMovements = movements.filter((m) => {
    if (filterTipe !== 'all' && m.tipe !== filterTipe) return false;
    if (search) {
      const s = search.toLowerCase();
      return (
        m.nama_barang.toLowerCase().includes(s) ||
        m.kode_barang.toLowerCase().includes(s) ||
        (m.no_referensi || '').toLowerCase().includes(s)
      );
    }
    return true;
  });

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
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Statistik ringkas
  const totalIn = filteredMovements.filter((m) => m.tipe === 'in').length;
  const totalOut = filteredMovements.filter((m) => m.tipe === 'out').length;
  const totalNilaiIn = filteredMovements
    .filter((m) => m.tipe === 'in')
    .reduce((sum, m) => sum + m.total, 0);
  const totalNilaiOut = filteredMovements
    .filter((m) => m.tipe === 'out')
    .reduce((sum, m) => sum + m.total, 0);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <nav className="bg-white dark:bg-gray-800 shadow-sm px-6 py-4 flex justify-between items-center">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-sm font-bold">IA</span>
          </div>
          <span className="font-semibold text-gray-900 dark:text-gray-100">InventarisAI</span>
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/items" className="text-sm text-gray-600 dark:text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:text-gray-100">
            ← Barang
          </Link>
          <Link href="/dashboard" className="text-sm text-gray-600 dark:text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:text-gray-100">
            Dashboard
          </Link>
        </div>
        <ThemeToggle />
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Riwayat Pergerakan Stok</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500 mt-1">
            Catatan semua barang masuk dan keluar
          </p>
        </div>

        {/* STAT CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4">
            <p className="text-xs text-gray-500 dark:text-gray-400 dark:text-gray-500 uppercase font-semibold">Total Transaksi</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">
              {filteredMovements.length}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4">
            <p className="text-xs text-gray-500 dark:text-gray-400 dark:text-gray-500 uppercase font-semibold">Barang Masuk</p>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">{totalIn}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4">
            <p className="text-xs text-gray-500 dark:text-gray-400 dark:text-gray-500 uppercase font-semibold">Barang Keluar</p>
            <p className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">{totalOut}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4">
            <p className="text-xs text-gray-500 dark:text-gray-400 dark:text-gray-500 uppercase font-semibold">Selisih Nilai</p>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">
              {formatRupiah(totalNilaiIn - totalNilaiOut)}
            </p>
          </div>
        </div>

        {/* FILTER & SEARCH */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 mb-4 flex flex-col md:flex-row gap-3">
          <div className="flex gap-2">
            <button
            onClick={() => setFilterTipe('all')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                filterTipe === 'all'
                ? 'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
            >
            Semua
            </button>
            <button
              onClick={() => setFilterTipe('in')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                filterTipe === 'in'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 hover:bg-gray-200'
              }`}
            >
              📥 Masuk
            </button>
            <button
              onClick={() => setFilterTipe('out')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                filterTipe === 'out'
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 hover:bg-gray-200'
              }`}
            >
              📤 Keluar
            </button>
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari barang, kode, atau referensi..."
            className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black placeholder:text-gray-400 dark:text-gray-500"
          />
        </div>

        {/* TABEL RIWAYAT */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400 dark:text-gray-500">Memuat data...</div>
          ) : filteredMovements.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-gray-500 dark:text-gray-400 dark:text-gray-500 mb-4">
                {movements.length === 0
                  ? 'Belum ada pergerakan stok. Mulai dengan klik tombol + atau − di halaman Barang.'
                  : 'Tidak ada pergerakan yang cocok dengan filter.'}
              </p>
              {movements.length === 0 && (
                <Link
                  href="/items"
                  className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition"
                >
                  Buka Daftar Barang
                </Link>
              )}
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 dark:text-gray-400 dark:text-gray-500 uppercase">Tipe</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 dark:text-gray-400 dark:text-gray-500 uppercase">Tanggal</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 dark:text-gray-400 dark:text-gray-500 uppercase">Barang</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-600 dark:text-gray-400 dark:text-gray-500 uppercase">Qty</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-gray-600 dark:text-gray-400 dark:text-gray-500 uppercase">Total</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 dark:text-gray-400 dark:text-gray-500 uppercase">Referensi</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-600 dark:text-gray-400 dark:text-gray-500 uppercase">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredMovements.map((m) => (
                  <tr key={m.id} className="border-b border-gray-100 hover:bg-gray-50 dark:bg-gray-900">
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2 py-1 rounded text-xs font-bold ${
                          m.tipe === 'in'
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                            : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                        }`}
                      >
                        {m.tipe === 'in' ? '📥 MASUK' : '📤 KELUAR'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700 whitespace-nowrap">
                      {formatDate(m.created_at)}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <p className="font-medium text-gray-900 dark:text-gray-100">{m.nama_barang}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 dark:text-gray-500 font-mono">{m.kode_barang}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-center font-bold text-gray-900 dark:text-gray-100">
                      {m.tipe === 'in' ? '+' : '−'}
                      {m.qty} {m.satuan}
                    </td>
                    <td className="px-4 py-3 text-sm text-right font-medium text-gray-900 dark:text-gray-100">
                      {formatRupiah(m.total)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400 dark:text-gray-500">
                      {m.no_referensi || <span className="text-gray-400 dark:text-gray-500">—</span>}
                    </td>
                    <td className="px-4 py-3 text-sm text-center">
                    <Link
                        href={`/movements/${m.id}`}
                        className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
                    >
                        Detail
                    </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Info footer */}
        {filteredMovements.length > 0 && (
          <div className="mt-4 text-xs text-gray-500 dark:text-gray-400 dark:text-gray-500 text-center">
            Menampilkan {filteredMovements.length} dari {movements.length} pergerakan terakhir
          </div>
        )}
      </main>
    </div>
  );
}
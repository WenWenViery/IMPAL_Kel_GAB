'use client';

import ThemeToggle from '@/components/ThemeToggle';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface Item {
  id: string;
  kode_barang: string;
  nama_barang: string;
  satuan: string;
  harga_satuan: number;
  stok_min: number;
  stok: number;
}

type MovementModal = {
  open: boolean;
  item: Item | null;
  tipe: 'in' | 'out';
};

export default function ItemsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();

  // Modal untuk movement
  const [modal, setModal] = useState<MovementModal>({ open: false, item: null, tipe: 'in' });
  const [movementQty, setMovementQty] = useState('');
  const [movementBayar, setMovementBayar] = useState('');
  const [movementRef, setMovementRef] = useState('');
  const [movementNote, setMovementNote] = useState('');
  const [movementLoading, setMovementLoading] = useState(false);
  const [movementError, setMovementError] = useState('');

  const fetchItems = async () => {
    try {
      const res = await fetch('/api/items');
      if (!res.ok) {
        if (res.status === 401) router.push('/login');
        return;
      }
      const data = await res.json();
      setItems(data.items || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/items/${deleteId}`, { method: 'DELETE' });
      if (res.ok) {
        setItems(items.filter((i) => i.id !== deleteId));
        setDeleteId(null);
      } else {
        alert('Gagal menghapus barang');
      }
    } catch {
      alert('Tidak dapat terhubung ke server');
    } finally {
      setDeleting(false);
    }
  };

  const openMovementModal = (item: Item, tipe: 'in' | 'out') => {
    setModal({ open: true, item, tipe });
    setMovementQty('');
    setMovementBayar('');
    setMovementRef('');
    setMovementNote('');
    setMovementError('');
  };

  const closeMovementModal = () => {
    setModal({ open: false, item: null, tipe: 'in' });
  };

  const handleMovementSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modal.item) return;
    setMovementError('');
    setMovementLoading(true);

    try {
      const qty = parseInt(movementQty) || 0;
      if (qty <= 0) {
        setMovementError('Qty harus lebih dari 0');
        return;
      }

      const payload: any = {
        item_id: modal.item.id,
        tipe: modal.tipe,
        qty,
        harga: modal.item.harga_satuan,
        no_referensi: movementRef || null,
        keterangan: movementNote || null,
      };

      // Hanya untuk 'in' yang butuh bayar
      if (modal.tipe === 'in' && movementBayar) {
        payload.bayar = parseInt(movementBayar) || 0;
      }

      const res = await fetch('/api/movements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setMovementError(data.error || 'Gagal menyimpan');
        return;
      }

      // Update item di list lokal
      setItems(
        items.map((i) =>
          i.id === modal.item!.id
            ? { ...i, stok: i.stok + (modal.tipe === 'in' ? qty : -qty) }
            : i
        )
      );

      closeMovementModal();
    } catch {
      setMovementError('Tidak dapat terhubung ke server');
    } finally {
      setMovementLoading(false);
    }
  };

  const filteredItems = items.filter(
    (item) =>
      item.kode_barang.toLowerCase().includes(search.toLowerCase()) ||
      item.nama_barang.toLowerCase().includes(search.toLowerCase())
  );

  const formatRupiah = (n: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(n);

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
          <Link href="/movements" className="text-sm text-gray-600 dark:text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:text-gray-100">
            Riwayat
          </Link>
          <Link href="/dashboard" className="text-sm text-gray-600 dark:text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:text-gray-100">
            ← Dashboard
          </Link>
        </div>
        <ThemeToggle />
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Daftar Barang</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500 mt-1">{items.length} barang terdaftar</p>
          </div>
          <Link
            href="/items/new"
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition"
          >
            + Tambah Barang
          </Link>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 mb-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode atau nama barang..."
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black placeholder:text-gray-400 dark:text-gray-500"
          />
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400 dark:text-gray-500">Memuat data...</div>
          ) : filteredItems.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-gray-500 dark:text-gray-400 dark:text-gray-500 mb-4">
                {items.length === 0
                  ? 'Belum ada barang. Mulai dengan menambah barang baru.'
                  : 'Tidak ada barang yang cocok dengan pencarian.'}
              </p>
              {items.length === 0 && (
                <Link
                  href="/items/new"
                  className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition"
                >
                  + Tambah Barang Pertama
                </Link>
              )}
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 dark:text-gray-400 dark:text-gray-500 uppercase">Kode</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 dark:text-gray-400 dark:text-gray-500 uppercase">Nama Barang</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-600 dark:text-gray-400 dark:text-gray-500 uppercase">Satuan</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-gray-600 dark:text-gray-400 dark:text-gray-500 uppercase">Harga</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-600 dark:text-gray-400 dark:text-gray-500 uppercase">Stok</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-600 dark:text-gray-400 dark:text-gray-500 uppercase">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => {
                  const stokRendah = item.stok <= item.stok_min;
                  return (
                    <tr key={item.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900">
                      <td className="px-4 py-3 text-sm font-mono text-gray-900 dark:text-gray-100">{item.kode_barang}</td>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">{item.nama_barang}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400 dark:text-gray-500 text-center">{item.satuan}</td>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100 text-right">
                        {formatRupiah(item.harga_satuan)}
                      </td>
                      <td className="px-4 py-3 text-sm text-center">
                        <span
                          className={`inline-block px-2 py-1 rounded font-medium ${
                            stokRendah ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300' : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                          }`}
                        >
                          {item.stok}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div className="flex justify-center items-center gap-2">
                          {/* TOMBOL - untuk barang keluar */}
                          <button
                            onClick={() => openMovementModal(item, 'out')}
                            disabled={item.stok === 0}
                            className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30 hover:bg-red-200 text-red-700 dark:text-red-300 font-bold disabled:opacity-40 disabled:cursor-not-allowed transition"
                            title="Barang Keluar"
                          >
                            −
                          </button>

                          {/* TOMBOL + untuk barang masuk */}
                          <button
                            onClick={() => openMovementModal(item, 'in')}
                            className="w-8 h-8 flex items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30 hover:bg-green-200 text-green-700 dark:text-green-300 font-bold transition"
                            title="Barang Masuk"
                          >
                            +
                          </button>

                          <div className="w-px h-5 bg-gray-200 mx-1"></div>

                          <Link
                            href={`/items/${item.id}/edit`}
                            className="text-blue-600 dark:text-blue-400 hover:underline font-medium text-sm"
                          >
                            Edit
                          </Link>
                          <button
                            onClick={() => setDeleteId(item.id)}
                            className="text-red-600 dark:text-red-400 hover:underline font-medium text-sm"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </main>

      {/* === MODAL HAPUS === */}
      {deleteId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">Hapus Barang?</h3>
            <p className="text-gray-600 dark:text-gray-400 dark:text-gray-500 mb-6">
              Barang yang dihapus tidak bisa dikembalikan. Yakin ingin menghapus?
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteId(null)}
                disabled={deleting}
                className="px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 text-gray-700 rounded-lg font-medium"
              >
                Batal
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium disabled:opacity-50"
              >
                {deleting ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === MODAL MOVEMENT (Barang Masuk/Keluar) === */}
      {modal.open && modal.item && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg max-w-md w-full p-6">
            <div className="mb-4">
              <span
                className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                  modal.tipe === 'in'
                    ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                    : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                }`}
              >
                {modal.tipe === 'in' ? '📥 BARANG MASUK' : '📤 BARANG KELUAR'}
              </span>
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mt-2">
                {modal.item.nama_barang}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500">
                {modal.item.kode_barang} · Stok saat ini:{' '}
                <strong className="text-gray-900 dark:text-gray-100">{modal.item.stok}</strong> {modal.item.satuan}
              </p>
            </div>

            <form onSubmit={handleMovementSubmit} className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Jumlah (Qty) <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setMovementQty(String(Math.max(1, (parseInt(movementQty) || 1) - 1)))}
                    className="w-10 h-10 flex items-center justify-center bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 rounded-lg font-bold text-lg"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    value={movementQty}
                    onChange={(e) => setMovementQty(e.target.value)}
                    required
                    min="1"
                    max={modal.tipe === 'out' ? modal.item.stok : undefined}
                    className="flex-1 px-3 py-2 text-center border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black font-bold text-lg"
                    placeholder="0"
                  />
                  <button
                    type="button"
                    onClick={() => setMovementQty(String((parseInt(movementQty) || 0) + 1))}
                    className="w-10 h-10 flex items-center justify-center bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 rounded-lg font-bold text-lg"
                  >
                    +
                  </button>
                </div>
                {modal.tipe === 'out' && (
                  <p className="text-xs text-red-500 mt-1">
                    Maks: {modal.item.stok} {modal.item.satuan}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  No. Referensi <span className="text-gray-400 dark:text-gray-500 font-normal">(opsional)</span>
                </label>
                <input
                  type="text"
                  value={movementRef}
                  onChange={(e) => setMovementRef(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black placeholder:text-gray-400 dark:text-gray-500"
                  placeholder={modal.tipe === 'in' ? 'INV-2025-001' : 'DO-2025-001'}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Keterangan <span className="text-gray-400 dark:text-gray-500 font-normal">(opsional)</span>
                </label>
                <input
                  type="text"
                  value={movementNote}
                  onChange={(e) => setMovementNote(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black placeholder:text-gray-400 dark:text-gray-500"
                  placeholder="Catatan tambahan"
                />
              </div>

              {/* Total (read-only) */}
              {parseInt(movementQty) > 0 && (
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400 dark:text-gray-500">Total Nilai:</span>
                    <strong className="text-gray-900 dark:text-gray-100">
                      {formatRupiah(parseInt(movementQty) * modal.item.harga_satuan)}
                    </strong>
                  </div>
                </div>
              )}

              {/* Bayar & Kembalian (khusus barang masuk) */}
              {modal.tipe === 'in' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Jumlah Bayar (Rp) <span className="text-gray-400 dark:text-gray-500 font-normal">(opsional)</span>
                    </label>
                    <input
                      type="number"
                      value={movementBayar}
                      onChange={(e) => setMovementBayar(e.target.value)}
                      min="0"
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black font-bold placeholder:text-gray-400 dark:text-gray-500 placeholder:font-normal"
                      placeholder="0"
                    />
                  </div>
                  {movementBayar && parseInt(movementQty) > 0 && parseInt(movementBayar) >= parseInt(movementQty) * modal.item.harga_satuan && (
                    <div className="bg-green-50 rounded-lg p-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400 dark:text-gray-500">Kembalian:</span>
                        <strong className="text-green-700 dark:text-green-300">
                          {formatRupiah(
                            parseInt(movementBayar) - parseInt(movementQty) * modal.item.harga_satuan
                          )}
                        </strong>
                      </div>
                    </div>
                  )}
                </>
              )}

              {movementError && (
                <div className="bg-red-50 text-red-600 dark:text-red-400 text-sm px-3 py-2 rounded-lg">
                  {movementError}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={movementLoading}
                  className={`flex-1 text-white font-medium px-4 py-2.5 rounded-lg transition disabled:opacity-50 ${
                    modal.tipe === 'in'
                      ? 'bg-green-600 hover:bg-green-700'
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  {movementLoading
                    ? 'Memproses...'
                    : modal.tipe === 'in'
                    ? 'Simpan Barang Masuk'
                    : 'Simpan Barang Keluar'}
                </button>
                <button
                  type="button"
                  onClick={closeMovementModal}
                  className="px-4 py-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 text-gray-700 rounded-lg font-medium"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
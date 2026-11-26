'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface ItemFormProps {
  initialData?: {
    id?: string;
    kode_barang: string;
    nama_barang: string;
    satuan: string;
    harga_satuan: number;
    stok_min: number;
    stok: number;
  };
  mode: 'create' | 'edit';
}

const SATUAN_OPTIONS = ['pcs', 'botol', 'bungkus', 'kg', 'gram', 'liter', 'ml', 'dus', 'karton', 'lusin'];

export default function ItemForm({ initialData, mode }: ItemFormProps) {
  const [kodeBarang, setKodeBarang] = useState(initialData?.kode_barang || '');
  const [namaBarang, setNamaBarang] = useState(initialData?.nama_barang || '');
  const [satuan, setSatuan] = useState(initialData?.satuan || 'pcs');
  const [hargaSatuan, setHargaSatuan] = useState(initialData?.harga_satuan?.toString() || '');
  const [stokMin, setStokMin] = useState(initialData?.stok_min?.toString() || '0');
  const [stok, setStok] = useState(initialData?.stok?.toString() || '0');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        kode_barang: kodeBarang.trim(),
        nama_barang: namaBarang.trim(),
        satuan,
        harga_satuan: parseInt(hargaSatuan) || 0,
        stok_min: parseInt(stokMin) || 0,
        // stok hanya bisa diisi saat CREATE (stok awal)
        // saat EDIT, stok tidak dikirim (backend tidak update stok via form)
        ...(mode === 'create' && { stok: parseInt(stok) || 0 }),
        // saat EDIT, kirim stok yang sama agar validasi Zod lolos
        ...(mode === 'edit' && { stok: initialData?.stok || 0 }),
      };

      const url = mode === 'create' ? '/api/items' : `/api/items/${initialData?.id}`;
      const method = mode === 'create' ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Gagal menyimpan barang');
        return;
      }

      router.push('/items');
      router.refresh();
    } catch {
      setError('Tidak dapat terhubung ke server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Kode Barang <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={kodeBarang}
          onChange={(e) => setKodeBarang(e.target.value)}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black font-bold placeholder:text-gray-400 placeholder:font-normal"
          placeholder="Contoh: BRG-001"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Nama Barang <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={namaBarang}
          onChange={(e) => setNamaBarang(e.target.value)}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black font-bold placeholder:text-gray-400 placeholder:font-normal"
          placeholder="Contoh: Indomie Goreng"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Satuan <span className="text-red-500">*</span>
          </label>
          <select
            value={satuan}
            onChange={(e) => setSatuan(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black font-bold"
          >
            {SATUAN_OPTIONS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Harga Satuan (Rp) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            value={hargaSatuan}
            onChange={(e) => setHargaSatuan(e.target.value)}
            required
            min="0"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black font-bold placeholder:text-gray-400 placeholder:font-normal"
            placeholder="3000"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Stok Minimum
        </label>
        <input
          type="number"
          value={stokMin}
          onChange={(e) => setStokMin(e.target.value)}
          min="0"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black font-bold placeholder:text-gray-400 placeholder:font-normal"
          placeholder="10"
        />
        <p className="text-xs text-gray-500 mt-1">Batas peringatan stok rendah</p>
      </div>

      {/* === STOK: Editable hanya saat CREATE, Readonly saat EDIT === */}
      {mode === 'create' ? (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Stok Awal
          </label>
          <input
            type="number"
            value={stok}
            onChange={(e) => setStok(e.target.value)}
            min="0"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black font-bold placeholder:text-gray-400 placeholder:font-normal"
            placeholder="0"
          />
          <p className="text-xs text-gray-500 mt-1">
            Stok awal saat barang didaftarkan. Setelah ini, gunakan tombol +/− di halaman daftar barang.
          </p>
        </div>
      ) : (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Stok Saat Ini
          </label>
          <div className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 font-bold">
            {initialData?.stok ?? 0}
          </div>
          <p className="text-xs text-gray-500 mt-1">
            ⚠️ Stok tidak dapat diubah lewat form ini. Gunakan tombol <strong>+</strong> atau <strong>−</strong> di halaman daftar barang untuk mencatat barang masuk/keluar.
          </p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 text-red-600 text-sm px-3 py-2 rounded-lg">
          {error}
        </div>
      )}

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2.5 rounded-lg transition disabled:opacity-50"
        >
          {loading ? 'Menyimpan...' : mode === 'create' ? 'Simpan Barang' : 'Update Barang'}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium px-6 py-2.5 rounded-lg transition"
        >
          Batal
        </button>
      </div>
    </form>
  );
}
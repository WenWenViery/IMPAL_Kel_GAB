'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import ItemForm from '@/components/items/ItemForm';

interface Item {
  id: string;
  kode_barang: string;
  nama_barang: string;
  satuan: string;
  harga_satuan: number;
  stok_min: number;
  stok: number;
}

export default function EditItemPage() {
  const params = useParams();
  const router = useRouter();
  const [item, setItem] = useState<Item | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const res = await fetch(`/api/items/${params.id}`);
        if (res.status === 401) {
          router.push('/login');
          return;
        }
        if (res.status === 404) {
          setError('Barang tidak ditemukan');
          return;
        }
        const data = await res.json();
        setItem(data.item);
      } catch {
        setError('Tidak dapat memuat data');
      } finally {
        setLoading(false);
      }
    };

    if (params.id) fetchItem();
  }, [params.id, router]);

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
        <Link href="/items" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-sm font-bold">IA</span>
          </div>
          <span className="font-semibold text-gray-900">InventarisAI</span>
        </Link>
        <Link href="/items" className="text-sm text-gray-600 hover:text-gray-900">
          ← Kembali
        </Link>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Edit Barang</h1>
          <p className="text-sm text-gray-500 mt-1">Ubah data barang</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          {loading ? (
            <p className="text-gray-500">Memuat data...</p>
          ) : error ? (
            <p className="text-red-600">{error}</p>
          ) : item ? (
            <ItemForm mode="edit" initialData={item} />
          ) : null}
        </div>
      </main>
    </div>
  );
}
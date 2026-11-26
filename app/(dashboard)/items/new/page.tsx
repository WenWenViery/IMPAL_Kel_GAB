'use client';

import Link from 'next/link';
import ItemForm from '@/components/items/ItemForm';

export default function NewItemPage() {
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
          <h1 className="text-2xl font-bold text-gray-900">Tambah Barang Baru</h1>
          <p className="text-sm text-gray-500 mt-1">Isi data barang dengan lengkap</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <ItemForm mode="create" />
        </div>
      </main>
    </div>
  );
}
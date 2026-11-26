'use client';

import Link from 'next/link';

interface Movement {
  id: string;
  tipe: 'in' | 'out';
  no_referensi: string | null;
  keterangan: string | null;
  total: number;
  bayar: number | null;
  kembalian: number | null;
  created_at: string;
}

interface Item {
  qty: number;
  harga: number;
  kode_barang: string;
  nama_barang: string;
  satuan: string;
}

interface ReceiptViewProps {
  movement: Movement;
  items: Item[];
}

export default function ReceiptView({ movement, items }: ReceiptViewProps) {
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
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      {/* Toolbar (tidak ikut tercetak) */}
      <div className="no-print max-w-2xl mx-auto mb-4 flex justify-between items-center">
        <Link
          href="/movements"
          className="text-sm text-gray-600 hover:text-gray-900 font-medium"
        >
          ← Kembali ke Riwayat
        </Link>
        <button
          onClick={handlePrint}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2.5 rounded-lg transition"
        >
          🖨️ Cetak Struk
        </button>
      </div>

      {/* Area struk (yang akan dicetak) */}
      <div className="print-receipt max-w-md mx-auto bg-white shadow-lg rounded-lg p-6 font-mono text-sm">
        {/* HEADER TOKO */}
        <div className="text-center border-b border-dashed border-gray-400 pb-3 mb-3">
          <h1 className="text-lg font-bold text-gray-900">INVENTARISAI</h1>
          <p className="text-xs text-gray-600 mt-1">Sistem Pendataan Inventaris</p>
          <p className="text-xs text-gray-600">Universitas Telkom</p>
        </div>

        {/* INFO TRANSAKSI */}
        <div className="text-xs space-y-1 mb-3">
          <div className="flex justify-between">
            <span className="text-gray-600">No. Ref</span>
            <span className="text-gray-900 font-medium">
              {movement.no_referensi || '-'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Tanggal</span>
            <span className="text-gray-900">{formatDate(movement.created_at)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Tipe</span>
            <span
              className={`font-bold ${
                movement.tipe === 'in' ? 'text-green-700' : 'text-red-700'
              }`}
            >
              {movement.tipe === 'in' ? '📥 BARANG MASUK' : '📤 BARANG KELUAR'}
            </span>
          </div>
          {movement.keterangan && (
            <div className="flex justify-between">
              <span className="text-gray-600">Keterangan</span>
              <span className="text-gray-900 text-right max-w-[60%]">
                {movement.keterangan}
              </span>
            </div>
          )}
        </div>

        {/* GARIS */}
        <div className="border-t border-dashed border-gray-400 my-3"></div>

        {/* TABEL ITEM */}
        <table className="w-full text-xs">
          <thead>
            <tr className="text-gray-600">
              <th className="text-left pb-1">Item</th>
              <th className="text-center pb-1 w-10">Qty</th>
              <th className="text-right pb-1">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => (
              <tr key={idx} className="border-t border-gray-200">
                <td className="py-1">
                  <div className="font-medium text-gray-900">{item.nama_barang}</div>
                  <div className="text-[10px] text-gray-500">
                    {item.kode_barang} · @ {formatRupiah(item.harga)}
                  </div>
                </td>
                <td className="text-center py-1 text-gray-900">
                  {item.qty}
                  <div className="text-[10px] text-gray-500">{item.satuan}</div>
                </td>
                <td className="text-right py-1 text-gray-900 font-medium">
                  {formatRupiah(item.qty * item.harga)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* GARIS */}
        <div className="border-t border-dashed border-gray-400 my-3"></div>

        {/* TOTAL & PEMBAYARAN */}
        <div className="text-xs space-y-1">
          <div className="flex justify-between font-bold text-gray-900">
            <span>TOTAL</span>
            <span>{formatRupiah(movement.total)}</span>
          </div>

          {movement.tipe === 'in' && movement.bayar != null && (
            <>
              <div className="flex justify-between">
                <span className="text-gray-600">Bayar</span>
                <span className="text-gray-900">{formatRupiah(movement.bayar)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Kembalian</span>
                <span className="text-gray-900">
                  {formatRupiah(movement.kembalian || 0)}
                </span>
              </div>
            </>
          )}
        </div>

        {/* FOOTER */}
        <div className="border-t border-dashed border-gray-400 mt-4 pt-3 text-center text-[10px] text-gray-600">
          <p>Terima kasih telah menggunakan InventarisAI</p>
          <p className="mt-1">
            Dicetak pada: {new Date().toLocaleString('id-ID')}
          </p>
        </div>
      </div>

      {/* Info (tidak ikut tercetak) */}
      <div className="no-print max-w-md mx-auto mt-4 text-center text-xs text-gray-500">
        💡 Klik "Cetak Struk" → pilih <strong>Save as PDF</strong> untuk simpan file
      </div>
    </div>
  );
}
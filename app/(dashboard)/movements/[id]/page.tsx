import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import pool from '@/lib/db';
import { verifyToken } from '@/lib/jwt';
import ReceiptView from './ReceiptView';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function MovementDetailPage({ params }: Props) {
  const { id } = await params;

  // Auth check
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;
  if (!token) redirect('/login');
  const payload = await verifyToken(token);
  if (!payload) redirect('/login');

  // Fetch movement
  const movementResult = await pool.query(
    `SELECT id, tipe, no_referensi, keterangan, total, bayar, kembalian, created_at
     FROM stock_movements
     WHERE id = $1 AND user_id = $2`,
    [id, payload.userId]
  );

  if (movementResult.rows.length === 0) notFound();

  // Fetch items
  const itemsResult = await pool.query(
    `SELECT mi.qty, mi.harga,
            i.kode_barang, i.nama_barang, i.satuan
     FROM movement_items mi
     JOIN items i ON i.id = mi.item_id
     WHERE mi.movement_id = $1
     ORDER BY i.nama_barang`,
    [id]
  );

  return (
    <ReceiptView
      movement={movementResult.rows[0]}
      items={itemsResult.rows}
    />
  );
}
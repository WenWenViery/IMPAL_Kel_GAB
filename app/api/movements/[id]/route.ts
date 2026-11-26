import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { verifyToken } from '@/lib/jwt';

async function getUser(req: NextRequest) {
  const token = req.cookies.get('auth_token')?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const payload = await getUser(req);

    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get movement header
    const movementResult = await pool.query(
      `SELECT id, tipe, no_referensi, keterangan, total, bayar, kembalian, created_at
       FROM stock_movements
       WHERE id = $1 AND user_id = $2`,
      [id, payload.userId]
    );

    if (movementResult.rows.length === 0) {
      return NextResponse.json({ error: 'Pergerakan tidak ditemukan' }, { status: 404 });
    }

    // Get items dalam movement ini
    const itemsResult = await pool.query(
      `SELECT mi.qty, mi.harga,
              i.kode_barang, i.nama_barang, i.satuan
       FROM movement_items mi
       JOIN items i ON i.id = mi.item_id
       WHERE mi.movement_id = $1
       ORDER BY i.nama_barang`,
      [id]
    );

    return NextResponse.json({
      movement: {
        ...movementResult.rows[0],
        items: itemsResult.rows,
      },
    });
  } catch (err) {
    console.error('GET movement detail error:', err);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}
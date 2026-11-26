import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { verifyToken } from '@/lib/jwt';

async function getUser(req: NextRequest) {
  const token = req.cookies.get('auth_token')?.value;
  if (!token) return null;
  return verifyToken(token);
}

// GET: list semua movement milik user
export async function GET(req: NextRequest) {
  try {
    const payload = await getUser(req);
    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const result = await pool.query(
      `SELECT sm.id, sm.tipe, sm.no_referensi, sm.keterangan,
              sm.total, sm.bayar, sm.kembalian, sm.created_at,
              mi.qty, mi.harga,
              i.kode_barang, i.nama_barang, i.satuan
       FROM stock_movements sm
       JOIN movement_items mi ON mi.movement_id = sm.id
       JOIN items i ON i.id = mi.item_id
       WHERE sm.user_id = $1
       ORDER BY sm.created_at DESC
       LIMIT 100`,
      [payload.userId]
    );

    return NextResponse.json({ movements: result.rows });
  } catch (err) {
    console.error('GET movements error:', err);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}

// POST: catat barang masuk atau keluar (atomic)
export async function POST(req: NextRequest) {
  const client = await pool.connect();

  try {
    const payload = await getUser(req);
    if (!payload) {
      client.release();
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { item_id, tipe, qty, harga, no_referensi, keterangan, bayar } = body;

    // Validasi input
    if (!item_id || !tipe || !qty || qty <= 0) {
      client.release();
      return NextResponse.json(
        { error: 'Data tidak valid: item, tipe, dan qty wajib diisi' },
        { status: 400 }
      );
    }

    if (tipe !== 'in' && tipe !== 'out') {
      client.release();
      return NextResponse.json(
        { error: 'Tipe harus "in" atau "out"' },
        { status: 400 }
      );
    }

    if (!harga || harga < 0) {
      client.release();
      return NextResponse.json(
        { error: 'Harga tidak valid' },
        { status: 400 }
      );
    }

    // Cek item exists & milik user
    const itemResult = await client.query(
      'SELECT id, stok, nama_barang FROM items WHERE id = $1 AND user_id = $2',
      [item_id, payload.userId]
    );

    if (itemResult.rows.length === 0) {
      client.release();
      return NextResponse.json(
        { error: 'Barang tidak ditemukan' },
        { status: 404 }
      );
    }

    const item = itemResult.rows[0];

    // Validasi stok cukup (untuk 'out')
    if (tipe === 'out' && item.stok < qty) {
      client.release();
      return NextResponse.json(
        { error: `Stok tidak mencukupi. Stok saat ini: ${item.stok}` },
        { status: 400 }
      );
    }

    // Hitung total & kembalian
    const total = qty * harga;
    let kembalian = null;
    if (tipe === 'in' && bayar != null) {
      if (bayar < total) {
        client.release();
        return NextResponse.json(
          { error: 'Jumlah bayar kurang dari total' },
          { status: 400 }
        );
      }
      kembalian = bayar - total;
    }

    // === TRANSAKSI ATOMIC ===
    await client.query('BEGIN');

    // 1. Insert movement
    const movementResult = await client.query(
      `INSERT INTO stock_movements
        (user_id, tipe, no_referensi, keterangan, total, bayar, kembalian)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id`,
      [payload.userId, tipe, no_referensi || null, keterangan || null, total, bayar || null, kembalian]
    );

    const movementId = movementResult.rows[0].id;

    // 2. Insert movement_items
    await client.query(
      `INSERT INTO movement_items (movement_id, item_id, qty, harga)
       VALUES ($1, $2, $3, $4)`,
      [movementId, item_id, qty, harga]
    );

    // 3. Update stok di items
    const stockChange = tipe === 'in' ? qty : -qty;
    await client.query(
      `UPDATE items SET stok = stok + $1 WHERE id = $2`,
      [stockChange, item_id]
    );

    await client.query('COMMIT');

    return NextResponse.json(
      {
        success: true,
        movement_id: movementId,
        tipe,
        item_nama: item.nama_barang,
        qty,
        total,
        kembalian,
      },
      { status: 201 }
    );
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('POST movement error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}
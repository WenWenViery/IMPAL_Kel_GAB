import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { verifyToken } from '@/lib/jwt';
import { itemSchema } from '@/lib/validators';

async function getUser(req: NextRequest) {
  const token = req.cookies.get('auth_token')?.value;
  if (!token) return null;
  return verifyToken(token);
}

// GET: ambil satu barang berdasarkan ID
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

    const result = await pool.query(
      `SELECT id, kode_barang, nama_barang, satuan, harga_satuan, stok_min, stok, created_at
       FROM items
       WHERE id = $1 AND user_id = $2`,
      [id, payload.userId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Barang tidak ditemukan' }, { status: 404 });
    }

    return NextResponse.json({ item: result.rows[0] });
  } catch (err) {
    console.error('GET item error:', err);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}

// PUT: update barang
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const payload = await getUser(req);

    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const parsed = itemSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { kode_barang, nama_barang, satuan, harga_satuan, stok_min, stok } = parsed.data;

    // Cek duplikat kode selain dirinya sendiri
    const existing = await pool.query(
      'SELECT id FROM items WHERE user_id = $1 AND kode_barang = $2 AND id != $3',
      [payload.userId, kode_barang, id]
    );

    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: 'Kode barang sudah digunakan' },
        { status: 409 }
      );
    }

    const result = await pool.query(
      `UPDATE items
       SET kode_barang = $1, nama_barang = $2, satuan = $3,
           harga_satuan = $4, stok_min = $5, stok = $6
       WHERE id = $7 AND user_id = $8
       RETURNING id, kode_barang, nama_barang, satuan, harga_satuan, stok_min, stok, created_at`,
      [kode_barang, nama_barang, satuan, harga_satuan, stok_min, stok, id, payload.userId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Barang tidak ditemukan' }, { status: 404 });
    }

    return NextResponse.json({ item: result.rows[0] });
  } catch (err) {
    console.error('PUT item error:', err);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}

// DELETE: hapus barang
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const payload = await getUser(req);

    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const result = await pool.query(
      'DELETE FROM items WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, payload.userId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Barang tidak ditemukan' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('DELETE item error:', err);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}
import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { verifyToken } from '@/lib/jwt';
import { itemSchema } from '@/lib/validators';

async function getUser(req: NextRequest) {
  const token = req.cookies.get('auth_token')?.value;
  if (!token) return null;
  return verifyToken(token);
}

// GET: list semua barang milik user yang login
export async function GET(req: NextRequest) {
  try {
    const payload = await getUser(req);
    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const result = await pool.query(
      `SELECT id, kode_barang, nama_barang, satuan, harga_satuan, stok_min, stok, created_at
       FROM items
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [payload.userId]
    );

    return NextResponse.json({ items: result.rows });
  } catch (err) {
    console.error('GET items error:', err);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}

// POST: tambah barang baru
export async function POST(req: NextRequest) {
  try {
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

    // Cek duplikat kode barang untuk user yang sama
    const existing = await pool.query(
      'SELECT id FROM items WHERE user_id = $1 AND kode_barang = $2',
      [payload.userId, kode_barang]
    );

    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: 'Kode barang sudah digunakan' },
        { status: 409 }
      );
    }

    const result = await pool.query(
      `INSERT INTO items (user_id, kode_barang, nama_barang, satuan, harga_satuan, stok_min, stok)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, kode_barang, nama_barang, satuan, harga_satuan, stok_min, stok, created_at`,
      [payload.userId, kode_barang, nama_barang, satuan, harga_satuan, stok_min, stok]
    );

    return NextResponse.json({ item: result.rows[0] }, { status: 201 });
  } catch (err) {
    console.error('POST item error:', err);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}
import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { verifyToken } from '@/lib/jwt';

async function getUser(req: NextRequest) {
  const token = req.cookies.get('auth_token')?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function GET(req: NextRequest) {
  try {
    const payload = await getUser(req);
    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = payload.userId;

    // === Query 1: Statistik utama (single query untuk efisiensi) ===
    const statsResult = await pool.query(
      `SELECT
        (SELECT COUNT(*) FROM items WHERE user_id = $1) AS total_items,
        (SELECT COALESCE(SUM(stok), 0) FROM items WHERE user_id = $1) AS total_stok,
        (SELECT COALESCE(SUM(stok * harga_satuan), 0) FROM items WHERE user_id = $1) AS total_nilai,
        (SELECT COUNT(*) FROM items WHERE user_id = $1 AND stok <= stok_min) AS stok_rendah_count,
        (SELECT COUNT(*) FROM stock_movements
          WHERE user_id = $1 AND tipe = 'in' AND DATE(created_at) = CURRENT_DATE) AS masuk_hari_ini,
        (SELECT COUNT(*) FROM stock_movements
          WHERE user_id = $1 AND tipe = 'out' AND DATE(created_at) = CURRENT_DATE) AS keluar_hari_ini,
        (SELECT COUNT(*) FROM stock_movements WHERE user_id = $1) AS total_transaksi`,
      [userId]
    );

    // === Query 2: List barang stok rendah (max 5) ===
    const lowStockResult = await pool.query(
      `SELECT id, kode_barang, nama_barang, satuan, stok, stok_min
       FROM items
       WHERE user_id = $1 AND stok <= stok_min
       ORDER BY stok ASC, nama_barang ASC
       LIMIT 5`,
      [userId]
    );

    // === Query 3: Aktivitas terbaru (5 terakhir) ===
    const recentResult = await pool.query(
      `SELECT sm.id, sm.tipe, sm.total, sm.created_at,
              mi.qty, i.nama_barang, i.satuan, i.kode_barang
       FROM stock_movements sm
       JOIN movement_items mi ON mi.movement_id = sm.id
       JOIN items i ON i.id = mi.item_id
       WHERE sm.user_id = $1
       ORDER BY sm.created_at DESC
       LIMIT 5`,
      [userId]
    );

    const stats = statsResult.rows[0];

    return NextResponse.json({
      stats: {
        totalItems: parseInt(stats.total_items) || 0,
        totalStok: parseInt(stats.total_stok) || 0,
        totalNilai: parseInt(stats.total_nilai) || 0,
        stokRendahCount: parseInt(stats.stok_rendah_count) || 0,
        masukHariIni: parseInt(stats.masuk_hari_ini) || 0,
        keluarHariIni: parseInt(stats.keluar_hari_ini) || 0,
        totalTransaksi: parseInt(stats.total_transaksi) || 0,
      },
      lowStockItems: lowStockResult.rows,
      recentMovements: recentResult.rows,
    });
  } catch (err) {
    console.error('GET stats error:', err);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}
import { z } from 'zod';

export const itemSchema = z.object({
  kode_barang: z.string().min(1, 'Kode barang wajib diisi').max(50, 'Kode barang maksimal 50 karakter'),
  nama_barang: z.string().min(1, 'Nama barang wajib diisi').max(255, 'Nama barang maksimal 255 karakter'),
  satuan: z.string().min(1, 'Satuan wajib diisi').max(20, 'Satuan maksimal 20 karakter'),
  harga_satuan: z.number().int().min(0, 'Harga tidak boleh negatif'),
  stok_min: z.number().int().min(0, 'Stok minimum tidak boleh negatif'),
  stok: z.number().int().min(0, 'Stok tidak boleh negatif'),
});

export type ItemInput = z.infer<typeof itemSchema>;
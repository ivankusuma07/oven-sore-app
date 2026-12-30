import { sql } from "@payloadcms/db-postgres";
import type { Payload, PayloadRequest } from "payload";

type Baris = { varianId: number; nama: string; jumlah: number; stokDiambil: number };
type Eksekutor = { execute: (q: ReturnType<typeof sql>) => Promise<{ rows: Record<string, unknown>[]; rowCount: number | null }> };

export class GagalSopan extends Error {}

const BERKURANG = ["dibayar", "dikirim", "selesai"];

/** Berapa stok yang seharusnya sudah diambil pesanan ini pada status barunya. */
export function targetStok(status: string, jumlah: number, sudahDiambil: number, pernah: boolean) {
  if (status === "batal") return 0;
  if (BERKURANG.includes(status) || pernah) return jumlah;
  return sudahDiambil;
}

/** Menjalankan pekerjaan dalam satu transaksi database. */
export async function transaksi<T>(payload: Payload, kerja: (db: Eksekutor, req: Partial<PayloadRequest>) => Promise<T>): Promise<T> {
  const id = await payload.db.beginTransaction();
  if (!id) throw new Error("Transaksi database tidak bisa dimulai");
  const sesi = (payload.db as unknown as { sessions: Record<string, { db: Eksekutor }> }).sessions[String(id)];
  try {
    const hasil = await kerja(sesi.db, { transactionID: id });
    await payload.db.commitTransaction(id);
    return hasil;
  } catch (e) {
    await payload.db.rollbackTransaction(id);
    throw e;
  }
}

/** Menyamakan stok varian dengan isi pesanan. Dipanggil di dalam transaksi, setelah baris pesanan dikunci. */
export async function samakanStok<T extends Baris>(db: Eksekutor, status: string, item: T[]): Promise<T[]> {
  const pernah = item.some((i) => i.stokDiambil > 0);
  const hasil = item.map((i) => ({ ...i }));
  // Urutan tetap, supaya dua transaksi tidak saling menunggu.
  for (const i of [...hasil].sort((a, b) => a.varianId - b.varianId)) {
    const beda = targetStok(status, i.jumlah, i.stokDiambil, pernah) - i.stokDiambil;
    if (beda === 0) continue;
    const r = await db.execute(sql`UPDATE varian SET stok = stok - ${beda} WHERE id = ${i.varianId} AND stok IS NOT NULL AND stok >= ${beda}`);
    if (r.rowCount) { i.stokDiambil += beda; continue; }
    const v = await db.execute(sql`SELECT stok FROM varian WHERE id = ${i.varianId}`);
    const stok = v.rows[0]?.stok;
    if (stok !== undefined && stok !== null)
      throw new GagalSopan(`Stok ${i.nama} tinggal ${stok}, sedangkan pesanan ini butuh ${beda} lagi. Status tidak diubah.`);
    // Varian dihapus atau stoknya tidak dihitung.
    if (beda < 0) i.stokDiambil = 0;
  }
  return hasil;
}

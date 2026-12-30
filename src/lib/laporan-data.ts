import "server-only";
import { notFound } from "next/navigation";
import type { PermintaanOrder } from "@/payload-types";
import { modul } from "./fitur";
import { hitungLaporan, periode, type PesananLaporan, TERJUAL } from "./laporan";
import { cms, wajibPeranPemilik } from "./payload";
import { tambahHari } from "./tanggal";

const bentuk = (o: PermintaanOrder): PesananLaporan => ({
  nomor: o.nomor || "Tanpa nomor", nama: o.nama, status: o.status, pengiriman: o.pengiriman, ongkir: o.ongkir ?? 0, dibayar: o.jumlahDibayar ?? 0, dibayarPada: o.dibayarPada ?? null,
  item: o.item.map((i) => ({ slug: i.slug, nama: i.nama, varian: i.varian ?? "", satuan: i.satuan, harga: i.harga, jumlah: i.jumlah })),
  kas: (o.kas ?? []).map((k) => ({ tanggal: k.tanggal, jumlah: k.jumlah })),
});

/** Angka keuangan hanya untuk pemilik. Akun demo boleh melihat data contohnya. */
export async function ambilLaporan(q: { p?: string; dari?: string; sampai?: string }) {
  const user = await wajibPeranPemilik();
  if (!modul("laporan")) notFound();
  const w = periode(q);
  const antara = { greater_than_equal: `${w.pembanding.dari}T00:00:00+07:00`, less_than: `${tambahHari(w.sampai, 1)}T00:00:00+07:00` };
  const { docs } = await (await cms()).find({
    collection: "permintaan-order", user, overrideAccess: false, pagination: false, depth: 0,
    where: { or: [{ and: [{ status: { in: TERJUAL } }, { dibayarPada: antara }] }, { "kas.tanggal": antara }] },
  });
  const semua = docs.map(bentuk);
  return { w, kini: hitungLaporan(semua, w.dari, w.sampai), dulu: hitungLaporan(semua, w.pembanding.dari, w.pembanding.sampai) };
}

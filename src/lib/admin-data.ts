import "server-only";
import type { Media, Tampilan } from "@/payload-types";
import type { FotoIsi, MenuIsi, SeksiIsi } from "./jenis-seksi";
import { fotoDari } from "./katalog";
import { cms, wajibMasuk } from "./payload";
import { rupiah } from "./pesan";

export async function daftarProdukAdmin() {
  const user = await wajibMasuk();
  const p = await cms();
  const [produk, varian] = await Promise.all([
    p.find({ collection: "produk", user, overrideAccess: false, pagination: false, sort: "id", depth: 1 }),
    p.find({ collection: "varian", user, overrideAccess: false, pagination: false, sort: "urutan", depth: 0 }),
  ]);
  return produk.docs.map((x) => {
    const v = varian.docs.filter((y) => y.produk === x.id), h = v.map((y) => y.harga);
    return {
      id: x.id, nama: x.nama, kategori: typeof x.kategori === "object" ? x.kategori.nama : "", foto: fotoDari(x.foto?.[0])?.kecil ?? "", varian: v.length,
      harga: h.length ? `${new Set(h).size > 1 ? "Mulai " : ""}${rupiah(Math.min(...h))}/${x.satuan}` : "Belum ada harga",
      habis: !!x.habis, stokNol: v.length > 0 && v.every((y) => y.stok === 0), siap: x.waktuPersiapan, tampil: x.tampil !== false,
    };
  });
}
export type BarisProduk = Awaited<ReturnType<typeof daftarProdukAdmin>>[number];

export async function kategoriAdmin() {
  const user = await wajibMasuk();
  const { docs } = await (await cms()).find({ collection: "kategori", user, overrideAccess: false, pagination: false, sort: "urutan", depth: 0 });
  return docs.map((k) => ({ id: k.id, nama: k.nama }));
}

/** Isi section dalam bentuk yang dipakai editor. */
export const seksiAdmin = (l: Tampilan["seksi"]): SeksiIsi[] =>
  (l ?? []).map((s, i) => ({
    k: s.id ?? `s${i}`, jenis: s.jenis, judul: s.judul ?? "", isi: s.isi ?? "", tampil: s.tampil !== false, video: s.video ?? "",
    foto: (s.foto ?? []).map(fotoAdmin).filter((f) => f !== null),
    produk: (s.produk ?? []).map((x) => (typeof x === "object" ? x.id : x)),
    butir: (s.butir ?? []).map((b, j) => ({ k: b.id ?? `b${j}`, judul: b.judul, isi: b.isi ?? "" })),
  }));
export const menuAdmin = (l: Tampilan["menuHeader"], awalan: string): MenuIsi[] =>
  (l ?? []).map((m, i) => ({ k: `${awalan}${i}`, label: m.label, tujuan: m.tujuan, tampil: m.tampil !== false }));
export const fotoAdmin = (m: number | Media | null | undefined): FotoIsi | null => (m && typeof m === "object" ? { id: m.id, url: fotoDari(m)?.sedang ?? "" } : null);

export async function pilihanProduk() {
  const user = await wajibMasuk();
  const { docs } = await (await cms()).find({ collection: "produk", user, overrideAccess: false, pagination: false, sort: "nama", depth: 0 });
  return docs.map((x) => [x.id, x.nama] as const);
}
export type PilihanProduk = Awaited<ReturnType<typeof pilihanProduk>>;

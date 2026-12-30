import "server-only";
import { cache } from "react";
import type { Media, Produk, Tampilan, Toko, Varian } from "@/payload-types";
import type { JenisSeksi } from "./jenis-seksi";
import { SITUS } from "./demo";
import { cms } from "./payload";

export type Foto = { kecil: string; sedang: string; besar: string; alt: string; lebar: number; tinggi: number };
export type VarianToko = { id: number; nama: string; harga: number; stok: number | null; foto: Foto | null };
export type ProdukToko = {
  id: number; nama: string; slug: string; deskripsi: string; satuan: string; min: number; siap: number;
  habis: boolean; custom: boolean; labelCatatan: string; layanan: string; dibuat: string;
  kategori: { nama: string; slug: string };
  foto: Foto[]; varian: VarianToko[];
  pilihan: { nama: string; isi: string[] }[];
  atribut: { nama: string; isi: string }[];
};

export function fotoDari(m: number | Media | null | undefined): Foto | null {
  if (!m || typeof m === "number" || !m.url) return null;
  const url = m.url;
  const relatif = (u?: string | null) => (u || url).replace(SITUS, "");
  return {
    kecil: relatif(m.sizes?.kecil?.url),
    sedang: relatif(m.sizes?.sedang?.url),
    besar: relatif(m.sizes?.besar?.url),
    alt: m.alt, lebar: m.width || 1, tinggi: m.height || 1,
  };
}
const daftarFoto = (l?: (number | Media)[] | null) => (l ?? []).map(fotoDari).filter((f): f is Foto => !!f);

function bentuk(p: Produk, varian: Varian[]): ProdukToko {
  const k = p.kategori;
  const v = varian.map((v) => ({ id: v.id, nama: v.nama, harga: v.harga, stok: v.stok ?? null, foto: fotoDari(v.foto) }));
  return {
    id: p.id, nama: p.nama, slug: p.slug || String(p.id), deskripsi: p.deskripsi || "", satuan: p.satuan,
    min: p.minimumOrder, siap: p.waktuPersiapan, dibuat: p.createdAt,
    habis: !!p.habis || v.length === 0 || v.every((x) => x.stok !== null && x.stok < p.minimumOrder),
    custom: !!p.custom, labelCatatan: p.labelCatatan || "Catatan", layanan: p.layananKirim || "semua",
    kategori: typeof k === "object" ? { nama: k.nama, slug: k.slug || "" } : { nama: "", slug: "" },
    foto: daftarFoto(p.foto), varian: v,
    pilihan: (p.atribut ?? []).filter((a) => a.dipilihPembeli).map((a) => ({ nama: a.nama, isi: a.isi.split(",").map((x) => x.trim()).filter(Boolean) })),
    atribut: (p.atribut ?? []).filter((a) => !a.dipilihPembeli).map((a) => ({ nama: a.nama, isi: a.isi })),
  };
}

/** Semua produk yang tampil, lengkap dengan variannya. Hanya data yang boleh dilihat pembeli. */
export const semuaProduk = cache(async (): Promise<ProdukToko[]> => {
  const p = await cms();
  const [produk, varian] = await Promise.all([
    p.find({ collection: "produk", where: { tampil: { equals: true } }, depth: 1, pagination: false, sort: "id" }),
    p.find({ collection: "varian", where: { tampil: { equals: true } }, depth: 1, pagination: false, sort: "urutan" }),
  ]);
  const per = Map.groupBy(varian.docs, (v) => (typeof v.produk === "object" ? v.produk.id : v.produk));
  return produk.docs
    .filter((x) => typeof x.kategori === "object" && x.kategori.tampil !== false)
    .map((x) => bentuk(x, per.get(x.id) ?? []));
});

export const semuaKategori = cache(async () => {
  const p = await cms();
  const { docs } = await p.find({ collection: "kategori", where: { tampil: { equals: true } }, sort: "urutan", pagination: false, depth: 1 });
  return docs.map((k) => ({ id: k.id, nama: k.nama, slug: k.slug || "", deskripsi: k.deskripsi || "", foto: fotoDari(k.foto) }));
});
export type KategoriToko = Awaited<ReturnType<typeof semuaKategori>>[number];

export const toko = cache(async (): Promise<Toko> => (await cms()).findGlobal({ slug: "toko", depth: 1 }));
export const tampilan = cache(async (): Promise<Tampilan> => (await cms()).findGlobal({ slug: "tampilan", depth: 1 }));
export const templateWa = cache(async () => (await cms()).findGlobal({ slug: "template-wa" }));
export const pembayaran = cache(async () => (await cms()).findGlobal({ slug: "pembayaran", depth: 1 }));

export type SeksiToko = {
  id: string; jenis: JenisSeksi; judul: string; isi: string; foto: Foto[]; video: string; produk: number[];
  butir: { judul: string; isi: string }[];
};
export const bentukSeksi = (l: Tampilan["seksi"]): SeksiToko[] =>
  (l ?? []).filter((s) => s.tampil !== false).map((s, i) => ({
    id: s.id || String(i), jenis: s.jenis, judul: s.judul || "", isi: s.isi || "", foto: daftarFoto(s.foto), video: s.video || "",
    produk: (s.produk ?? []).map((x) => (typeof x === "object" ? x.id : x)),
    butir: (s.butir ?? []).map((b) => ({ judul: b.judul, isi: b.isi || "" })),
  }));

export const menuTampil = (l: Tampilan["menuHeader"]) =>
  (l ?? []).filter((m) => m.tampil !== false).map((m) => ({ label: m.label, tujuan: m.tujuan }));

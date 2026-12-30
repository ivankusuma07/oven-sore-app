import "server-only";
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

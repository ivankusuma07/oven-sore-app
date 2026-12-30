// Aturan pemesanan yang sama untuk browser (pesan langsung terlihat) dan server (penentu akhir).
import type { ProdukToko } from "./katalog";
import type { Kurir } from "./kurir";
import type { ItemPesan } from "./pesan";
import { waValid } from "./pesan";
import { tambahHari, tanggalPanjang, tanggalValid } from "./tanggal";

export type ItemKeranjang = { varianId: number; pilihan: string[]; catatan: string; jumlah: number };
export type DataPembeli = {
  nama: string; wa: string; tanggal: string; pengiriman: "ambil" | "antar"; kecamatan: string; alamat: string; kurir: string;
};
export type Galat = Partial<Record<keyof DataPembeli | "item", string>>;

export type ItemLengkap = ItemKeranjang & { produk: ProdukToko; varian: ProdukToko["varian"][number]; satuanVarian: string };

export function lengkapi(items: ItemKeranjang[], katalog: ProdukToko[]): ItemLengkap[] {
  return items.flatMap((i) => {
    const produk = katalog.find((p) => p.varian.some((v) => v.id === i.varianId));
    const varian = produk?.varian.find((v) => v.id === i.varianId);
    return produk && varian ? [{ ...i, produk, varian, satuanVarian: [varian.nama, ...i.pilihan].join(", ") }] : [];
  });
}

export const siapHari = (items: ItemLengkap[]) => Math.max(0, ...items.map((i) => i.produk.siap));
export const kurirUntuk = (items: ItemLengkap[], kurir: Kurir[]) =>
  items.some((i) => i.produk.layanan === "sameday") ? kurir.filter((k) => k.sameday) : kurir;

export function periksaItem(items: ItemLengkap[]): string | undefined {
  if (!items.length) return "Keranjang masih kosong.";
  const perVarian = new Map<number, number>();
  for (const i of items) {
    const n = `${i.produk.nama} ${i.varian.nama}`;
    if (!Number.isInteger(i.jumlah) || i.jumlah < i.produk.min) return `${n} minimal dipesan ${i.produk.min} ${i.produk.satuan}.`;
    if (i.jumlah > 999) return `Untuk ${n} sebanyak itu, tanya admin dulu lewat WhatsApp.`;
    if (i.produk.habis || i.varian.stok === 0) return `${n} sudah habis. Hapus dulu dari keranjang.`;
    if (i.produk.pilihan.some((p, k) => !p.isi.includes(i.pilihan[k]))) return `Pilih ${i.produk.pilihan.map((p) => p.nama.toLowerCase()).join(" dan ")} untuk ${i.produk.nama}.`;
    if (i.catatan.length > 300) return `Catatan untuk ${n} paling panjang 300 huruf.`;
    const jumlah = (perVarian.get(i.varianId) ?? 0) + i.jumlah;
    perVarian.set(i.varianId, jumlah);
    if (i.varian.stok !== null && jumlah > i.varian.stok) return `Stok ${n} tinggal ${i.varian.stok} ${i.produk.satuan}.`;
  }
}

export function periksaPembeli(d: DataPembeli, siap: number, hariIni: string): Galat {
  const g: Galat = {};
  if (!d.nama.trim()) g.nama = "Isi nama kamu.";
  else if (d.nama.length > 80) g.nama = "Nama paling panjang 80 huruf.";
  if (!d.wa.trim()) g.wa = "Isi nomor WhatsApp kamu.";
  else if (!waValid(d.wa)) g.wa = "Nomor belum benar. Contoh: 0812-3456-7890.";
  const min = tambahHari(hariIni, siap);
  if (!tanggalValid(d.tanggal)) g.tanggal = "Pilih tanggal.";
  else if (d.tanggal < min) g.tanggal = `Paling cepat ${tanggalPanjang(min)}.`;
  else if (d.tanggal > tambahHari(hariIni, 365)) g.tanggal = "Tanggalnya paling jauh satu tahun dari sekarang.";
  if (d.pengiriman === "antar") {
    if (!d.kecamatan.trim()) g.kecamatan = "Isi kecamatan dan kotanya.";
    if (d.alamat.trim().length < 10) g.alamat = "Tulis alamat lengkap: jalan, nomor rumah, RT/RW, dan patokan.";
    else if (d.alamat.length > 500) g.alamat = "Alamat paling panjang 500 huruf.";
  } else if (d.pengiriman !== "ambil") g.pengiriman = "Pilih diambil atau diantar.";
  return g;
}

export const itemPesan = (items: ItemLengkap[], situs: string): ItemPesan[] =>
  items.map((i) => ({
    nama: i.produk.nama, varian: i.satuanVarian, catatan: i.catatan.trim(), jumlah: i.jumlah,
    satuan: i.produk.satuan, harga: i.varian.harga, url: `${situs}/produk/${i.produk.slug}`,
  }));

export const infoPesanan = (d: DataPembeli, toko: string, nomor: string, kurir?: Kurir) => ({
  nama_toko: toko,
  nama_pembeli: d.nama.trim(),
  no_order: nomor,
  tanggal: tanggalPanjang(d.tanggal),
  pengiriman: d.pengiriman === "antar" ? `Diantar ke ${d.kecamatan.trim()}` : "Diambil di toko",
  alamat: d.pengiriman === "antar" ? d.alamat.trim() : "",
  ongkir: d.pengiriman !== "antar" ? "" : kurir ? `Rp${kurir.tarif.toLocaleString("id-ID")} (${kurir.nama})` : "dikonfirmasi admin",
});

export function pilihTemplate(items: ItemLengkap[]): "custom" | "pesanSekarang" | "keranjang" {
  if (items.length !== 1) return "keranjang";
  return items[0].produk.custom ? "custom" : "pesanSekarang";
}

"use server";
import { headers } from "next/headers";
import { TEMPLATE, TEMPLATE_ITEM } from "@/collections/pengaturan";
import { MODE_DEMO, SITUS } from "./demo";
import { fitur } from "./fitur";
import { semuaProduk, templateWa, toko } from "./katalog";
import {
  type DataPembeli, type Galat, infoPesanan, type ItemKeranjang, itemPesan, kurirUntuk, lengkapi, periksaItem, periksaPembeli, pilihTemplate, siapHari,
} from "./order";
import { cms } from "./payload";
import { linkWa, nomorWa, susunPesanan } from "./pesan";
import { transaksi } from "./stok";
import { hariIni } from "./tanggal";

// Batas per pengunjung. Cukup di memori, karena website berjalan sebagai satu proses di VPS.
const catatan = new Map<string, number[]>();
function terlaluSering(ip: string, batas: number) {
  const kini = Date.now();
  if (catatan.size > 5000) catatan.clear();
  const l = (catatan.get(ip) ?? []).filter((t) => kini - t < 10 * 60e3);
  l.push(kini);
  catatan.set(ip, l);
  return l.length > batas;
}
// Caddy menambahkan alamat asli di posisi terakhir.
const alamatIp = async () => (await headers()).get("x-forwarded-for")?.split(",").at(-1)?.trim() || "lokal";

export type HasilPesan = { link: string; nomor: string } | { galat: Galat };

export async function kirimPesanan(kunci: string, isi: ItemKeranjang[], d: DataPembeli): Promise<HasilPesan> {
  if (typeof kunci !== "string" || !/^[\w-]{16,64}$/.test(kunci) || !Array.isArray(isi) || isi.length > 40 || !d)
    return { galat: { item: "Pesanan tidak bisa dibaca. Muat ulang halaman ini." } };
  const teks = (x: unknown) => (typeof x === "string" ? x : "");
  const pembeli: DataPembeli = {
    nama: teks(d.nama), wa: teks(d.wa), tanggal: teks(d.tanggal), pengiriman: d.pengiriman,
    kecamatan: teks(d.kecamatan).slice(0, 120), alamat: teks(d.alamat), kurir: teks(d.kurir),
  };
  const bersih = isi.map((i) => ({
    varianId: Number(i?.varianId), jumlah: Number(i?.jumlah), catatan: teks(i?.catatan),
    pilihan: Array.isArray(i?.pilihan) ? i.pilihan.map(teks) : [],
  }));

  const [katalog, t, tpl, f, p] = await Promise.all([semuaProduk(), toko(), templateWa(), fitur(), cms()]);
  const items = lengkapi(bersih, katalog);
  const galat = periksaPembeli(pembeli, siapHari(items), hariIni());
  const galatItem = items.length < bersih.length ? "Ada produk yang sudah tidak dijual. Hapus dulu dari keranjang." : periksaItem(items);
  if (galatItem) galat.item = galatItem;
  if (Object.keys(galat).length) return { galat };

  const antar = pembeli.pengiriman === "antar";
  const kurir = antar ? kurirUntuk(items, f.kurir).find((k) => k.id === pembeli.kurir) : undefined;
  const ongkir = kurir?.tarif ?? 0;

  const cariLama = async () =>
    (await p.find({ collection: "permintaan-order", where: { kunci: { equals: kunci } }, limit: 1 })).docs[0]?.nomor;
  let nomor = await cariLama();
  if (!nomor) {
    if (terlaluSering(await alamatIp(), 12)) return { galat: { item: "Terlalu banyak pesanan dari perangkat ini. Coba lagi 10 menit lagi." } };
    try {
      nomor = await transaksi(p, async (_, req) => {
        const o = await p.create({
          collection: "permintaan-order", req,
          data: {
            kunci,
            // Di website demo, pengunjung lain bisa membuka admin yang sama.
            nama: MODE_DEMO ? "Pengunjung demo" : pembeli.nama.trim(),
            nomorWhatsapp: MODE_DEMO ? "6281234567890" : nomorWa(pembeli.wa),
            kecamatan: antar ? (MODE_DEMO ? "Coblong, Kota Bandung" : pembeli.kecamatan.trim()) : "",
            alamat: antar ? (MODE_DEMO ? "Jl. Contoh No. 12, RT 03/RW 05" : pembeli.alamat.trim()) : "",
            tanggal: pembeli.tanggal, pengiriman: pembeli.pengiriman, status: "baru",
            item: items.map((i) => ({
              varianId: i.varianId, slug: i.produk.slug, nama: i.produk.nama, varian: i.satuanVarian,
              catatan: MODE_DEMO && i.catatan.trim() ? "Contoh catatan" : i.catatan.trim(),
              satuan: i.produk.satuan, harga: i.varian.harga, jumlah: i.jumlah, preorder: i.produk.siap > 0, stokDiambil: 0,
            })),
            ongkir, kurir: kurir?.nama,
            estimasiTotal: items.reduce((s, i) => s + i.varian.harga * i.jumlah, ongkir),
          },
        });
        const n = `OS-${String(o.id + 135).padStart(4, "0")}`;
        await p.update({ collection: "permintaan-order", id: o.id, data: { nomor: n }, req });
        return n;
      });
    } catch (e) {
      // Dua klik bersamaan: yang kedua ditolak kunci unik, lalu memakai nomor yang pertama.
      nomor = await cariLama().catch(() => undefined);
      if (!nomor) p.logger.error({ err: e }, "Pesanan gagal disimpan");
    }
  }

  const jenis = pilihTemplate(items);
  const pesan = susunPesanan(
    { pesan: tpl[jenis] || TEMPLATE[jenis], item: tpl.item || TEMPLATE_ITEM },
    itemPesan(items, SITUS), infoPesanan(pembeli, t.nama, nomor || "", kurir), ongkir,
  );
  return { link: linkWa(tpl.nomor || "", pesan), nomor: nomor || "" };
}

export type HasilLacak = { kurir: string; resi: string; langkah: { nama: string; waktu: string; selesai: boolean }[] } | { galat: string };

export async function lacakPaket(resi: string): Promise<HasilLacak> {
  if (!(await fitur()).lacak) return { galat: "Fitur lacak pesanan sedang tidak aktif." };
  if (terlaluSering("lacak:" + (await alamatIp()), 30)) return { galat: "Terlalu sering mengecek. Coba lagi 10 menit lagi." };
  const bersih = String(resi ?? "").trim().toUpperCase().slice(0, 60);
  if (!bersih) return { galat: "Isi nomor resi dulu." };
  const { docs } = await (await cms()).find({ collection: "permintaan-order", where: { nomorResi: { equals: bersih } }, limit: 1 });
  const o = docs[0];
  if (!o) return { galat: "Nomor resi tidak ditemukan. Periksa lagi nomor yang dikirim admin." };
  const selesai = o.status === "selesai";
  return {
    kurir: o.kurir || "Kurir toko", resi: bersih,
    langkah: [
      { nama: "Paket diserahkan ke kurir", waktu: o.updatedAt, selesai: true },
      { nama: "Dalam perjalanan", waktu: "", selesai: true },
      { nama: "Paket diterima", waktu: "", selesai },
    ],
  };
}

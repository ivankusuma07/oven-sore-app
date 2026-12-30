import "server-only";
import writeExcelFile, { type Row } from "write-excel-file/node";
import type { Toko } from "@/payload-types";
import { type Laporan, nilaiProduk, type Periode, rentang, ringkas, skala, tanggalPendek, tanggalSedang } from "./laporan";
import { BATANG, bersih, BAWAH, buatPdf, GARIS, garis, kepalaPdf, KANAN, KIRI, LATAR, LEBAR, logoPng, REDUP, tabel, TINTA } from "./pdf";
import { rupiah } from "./pesan";
import { LencanaStatus } from "./status";
import { hariIni } from "./tanggal";

export const uang = (n: number) => (n < 0 ? "-" + rupiah(-n) : rupiah(n));
export const CATATAN = "Laporan ini berisi penjualan, bukan laba, karena biaya bahan dan biaya lain tidak dicatat di website.";
const wib = (iso: string) => hariIni(new Date(iso));

export async function laporanPdf(l: Laporan, w: Periode, t: Toko, wa: string) {
  const logo = await logoPng(t);
  return buatPdf(`Laporan penjualan ${t.nama}`, `Laporan penjualan ${t.nama}, dibuat ${tanggalSedang(hariIni())}`, (d) => {
    const bawah = kepalaPdf(d, t, logo, wa);
    d.font("hias").fontSize(24).fillColor(TINTA).text("Laporan penjualan", 310, 44, { width: KANAN - 310, align: "right" });
    d.font("biasa").fontSize(10.5).fillColor(REDUP).text(rentang(w.dari, w.sampai), 310, 76, { width: KANAN - 310, align: "right" });
    let y = Math.max(bawah, 96) + 22;

    const angka: [string, string][] = [["Penjualan produk", uang(l.penjualan)], ["Pesanan terjual", String(l.jumlah)], ["Rata-rata per pesanan", uang(l.rata)], ["Uang masuk", uang(l.uangMasuk)], ["Ongkir ditagih", uang(l.ongkir)], ["Belum dibayar", uang(l.belum)]];
    const lk = (LEBAR - 20) / 3;
    angka.forEach(([n, v], i) => {
      const x = KIRI + (i % 3) * (lk + 10), yy = y + Math.floor(i / 3) * 66;
      d.roundedRect(x, yy, lk, 56, 8).fillAndStroke(LATAR, GARIS);
      d.font("biasa").fontSize(9).fillColor(REDUP).text(n, x + 12, yy + 11, { width: lk - 24, lineBreak: false });
      d.font("tebal").fontSize(15).fillColor(TINTA).text(v, x + 12, yy + 27, { width: lk - 24, lineBreak: false });
    });
    y += 132 + 14;

    const judul = (s: string, perlu: number) => {
      if (y + perlu > BAWAH) { d.addPage(); y = 48; }
      d.font("hias").fontSize(15).fillColor(TINTA).text(s, KIRI, y); y += 26;
    };
    if (l.jumlah) {
      const { per, batang } = l.grafik;
      judul(`Penjualan per ${per}`, 190);
      const s = skala(Math.max(...batang.map((b) => b.nilai))), maks = s.at(-1)!, x0 = KIRI + 44, lebar = KANAN - x0, tinggi = 120;
      d.fontSize(8.5).font("biasa");
      for (const n of s) {
        const yy = y + tinggi - (n / maks) * tinggi;
        d.moveTo(x0, yy).lineTo(KANAN, yy).lineWidth(0.7).strokeColor(GARIS).stroke();
        d.fillColor(REDUP).text(ringkas(n), KIRI, yy - 5, { width: 38, align: "right", lineBreak: false });
      }
      const petak = lebar / batang.length, lb = Math.min(20, petak - 2), lompat = Math.ceil(batang.length / 8);
      batang.forEach((b, i) => {
        const h = (b.nilai / maks) * tinggi, x = x0 + i * petak + (petak - lb) / 2, r = Math.min(3, h, lb / 2);
        if (h > 0) d.path(`M${x} ${y + tinggi} V${y + tinggi - h + r} Q${x} ${y + tinggi - h} ${x + r} ${y + tinggi - h} H${x + lb - r} Q${x + lb} ${y + tinggi - h} ${x + lb} ${y + tinggi - h + r} V${y + tinggi} Z`).fill(BATANG);
        if (i % lompat === 0) d.fillColor(REDUP).text(b.label, x + lb / 2 - 25, y + tinggi + 6, { width: 50, align: "center", lineBreak: false });
      });
      y += tinggi + 34;

      judul("Produk terlaris", 90);
      y = tabel(d, y, [{ judul: "Produk", lebar: 260 }, { judul: "Terjual", lebar: 110, kanan: true }, { judul: "Penjualan", lebar: LEBAR - 374, kanan: true }], l.produk.slice(0, 15).map((p) => ({ sel: [p.nama, `${p.jumlah.toLocaleString("id-ID")} ${p.satuan}`, uang(p.nilai)] }))) + 14;
      d.font("biasa").fontSize(10).fillColor(TINTA);
      if (y + 20 > BAWAH) { d.addPage(); y = 48; }
      d.text(`Diambil di toko: ${l.ambil.jumlah} pesanan, ${uang(l.ambil.nilai)}.  Diantar: ${l.antar.jumlah} pesanan, ${uang(l.antar.nilai)}.`, KIRI, y, { width: LEBAR }); y = d.y + 20;

      judul("Daftar pesanan", 90);
      y = tabel(d, y, [{ judul: "Tanggal", lebar: 58 }, { judul: "Nomor", lebar: 58 }, { judul: "Pembeli", lebar: 115 }, { judul: "Status", lebar: 58 }, { judul: "Produk", lebar: 72, kanan: true }, { judul: "Ongkir", lebar: 62, kanan: true }, { judul: "Dibayar", lebar: LEBAR - 427, kanan: true }],
        l.pesanan.map((o) => ({ sel: [tanggalPendek(wib(o.dibayarPada!)), o.nomor, o.nama, LencanaStatus(o.status)[1], uang(nilaiProduk(o)), uang(o.ongkir), uang(o.dibayar)] }))) + 14;
    } else {
      d.font("biasa").fontSize(11).fillColor(TINTA).text("Belum ada penjualan di periode ini.", KIRI, y); y += 28;
    }
    if (y + 34 > BAWAH) { d.addPage(); y = 48; }
    garis(d, y);
    d.font("biasa").fontSize(9).fillColor(REDUP).text(bersih(`${CATATAN} Pesanan dihitung pada tanggal statusnya menjadi Dibayar. Uang masuk dihitung pada tanggal pembayarannya dicatat, termasuk DP.`), KIRI, y + 10, { width: LEBAR, lineGap: 2 });
  });
}

const RP = "#,##0", TGL = "dd/mm/yyyy";
const kepala = (l: string[]): Row => l.map((value) => ({ value, fontWeight: "bold" as const, backgroundColor: "#f7e9d6" }));
const rp = (value: number) => ({ value, type: Number, format: RP });
const teks = (value: string) => ({ value, type: String });
const tgl = (iso: string) => ({ value: new Date(wib(iso) + "T00:00:00Z"), type: Date, format: TGL });
const lebar = (...l: number[]) => l.map((width) => ({ width }));

export async function laporanXlsx(l: Laporan, w: Periode, t: Toko): Promise<Buffer> {
  return writeExcelFile([
    { sheet: "Ringkasan", columns: lebar(28, 34), data: [
      [{ value: `Laporan penjualan ${t.nama}`, fontWeight: "bold" }], [teks("Periode"), teks(rentang(w.dari, w.sampai))], [],
      [teks("Penjualan produk"), rp(l.penjualan)], [teks("Pesanan terjual"), rp(l.jumlah)], [teks("Rata-rata per pesanan"), rp(l.rata)], [teks("Uang masuk"), rp(l.uangMasuk)], [teks("Ongkir ditagih"), rp(l.ongkir)], [teks("Belum dibayar"), rp(l.belum)], [], [teks(CATATAN)],
    ] },
    { sheet: "Pesanan", columns: lebar(13, 12, 24, 12, 12, 50, 14, 12, 14, 14, 14), stickyRowsCount: 1, data: [
      kepala(["Tanggal", "Nomor", "Pembeli", "Status", "Pengiriman", "Isi pesanan", "Produk", "Ongkir", "Total", "Dibayar", "Sisa"]),
      ...l.pesanan.map((o): Row => { const n = nilaiProduk(o), total = n + o.ongkir; return [tgl(o.dibayarPada!), teks(o.nomor), teks(o.nama), teks(LencanaStatus(o.status)[1]), teks(o.pengiriman === "antar" ? "Diantar" : "Diambil"), teks(o.item.filter((i) => i.jumlah).map((i) => `${i.jumlah} ${i.nama}${i.varian ? ` (${i.varian})` : ""}`).join(", ")), rp(n), rp(o.ongkir), rp(total), rp(o.dibayar), rp(Math.max(0, total - o.dibayar))]; }),
    ] },
    { sheet: "Produk", columns: lebar(32, 12, 12, 16), stickyRowsCount: 1, data: [kepala(["Produk", "Terjual", "Satuan", "Penjualan"]), ...l.produk.map((p): Row => [teks(p.nama), rp(p.jumlah), teks(p.satuan), rp(p.nilai)])] },
    { sheet: "Uang masuk", columns: lebar(13, 12, 24, 16), stickyRowsCount: 1, data: [kepala(["Tanggal", "Nomor", "Pembeli", "Jumlah"]), ...l.kas.map((k): Row => [tgl(k.tanggal), teks(k.nomor), teks(k.nama), rp(k.jumlah)])] },
  ]).toBuffer();
}

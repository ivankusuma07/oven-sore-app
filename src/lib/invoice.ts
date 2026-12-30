import "server-only";
import type { PermintaanOrder, Toko } from "@/payload-types";
import { tanggalSedang } from "./laporan";
import { bersih, buatPdf, garis, kepalaPdf, KANAN, KIRI, LATAR, LEBAR, logoPng, REDUP, tabel, TINTA, BAWAH } from "./pdf";
import { type AturanBayar, hitungBayar, rupiah } from "./pesan";
import { hariIni } from "./tanggal";

export const nomorInvoice = (o: PermintaanOrder) => (o.nomor || `OS-${o.id}`).replace(/^OS-/, "INV-");
export const waLokal = (n?: string | null) => (n ? "0" + n.replace(/^62/, "").replace(/(\d{3})(\d{4})(\d+)/, "$1-$2-$3") : "");

export async function invoicePdf(o: PermintaanOrder, t: Toko, wa: string, a: AturanBayar, situs: string) {
  const logo = await logoPng(t), nomor = nomorInvoice(o);
  const item = o.item.filter((i) => i.jumlah > 0), subtotal = item.reduce((s, i) => s + i.harga * i.jumlah, 0);
  const total = subtotal + (o.ongkir ?? 0), dibayar = o.jumlahDibayar ?? 0, sisa = Math.max(0, total - dibayar), batal = o.status === "batal";
  const [status, latar, warna] = batal ? ["DIBATALKAN", "#e9e2dc", "#4e3b30"] : !sisa ? ["LUNAS", "#d8f0df", "#0b4d2d"] : dibayar ? ["DIBAYAR SEBAGIAN", "#f0cf9f", TINTA] : ["BELUM DIBAYAR", "#f6dfe2", "#8f2438"];
  return buatPdf(`${nomor} ${t.nama}`, `${nomor} dari ${t.nama}, dibuat ${tanggalSedang(hariIni())}`, (d) => {
    const bawahKepala = kepalaPdf(d, t, logo, wa);
    d.font("hias").fontSize(28).fillColor(TINTA).text("Invoice", 330, 42, { width: KANAN - 330, align: "right" });
    d.font("tebal").fontSize(11).text(nomor, 330, 78, { width: KANAN - 330, align: "right" });
    d.fontSize(9);
    const lb = d.widthOfString(status) + 20;
    d.roundedRect(KANAN - lb, 98, lb, 20, 10).fill(latar);
    d.fillColor(warna).text(status, KANAN - lb, 103, { width: lb, align: "center", lineBreak: false });

    let y = Math.max(bawahKepala, 122) + 20;
    garis(d, y); y += 16;
    const kotak = (judul: string, isi: string[], x: number, w: number) => {
      d.font("biasa").fontSize(9).fillColor(REDUP).text(judul, x, y, { width: w });
      d.font("tebal").fontSize(11).fillColor(TINTA).text(bersih(isi[0]), x, y + 14, { width: w });
      d.font("biasa").fontSize(9.5).text(isi.slice(1).filter(Boolean).map(bersih).join("\n"), { width: w, lineGap: 2 });
      return d.y;
    };
    const kiri = kotak("Untuk", [o.nama, waLokal(o.nomorWhatsapp), o.alamat ?? "", o.kecamatan ?? ""], KIRI, 250);
    const kanan = kotak("Pesanan", [o.nomor || "-", `Dipesan ${tanggalSedang(hariIni(new Date(o.createdAt)))}`, `${o.pengiriman === "antar" ? "Diantar" : "Diambil"} ${tanggalSedang(o.tanggal)}`, o.pengiriman === "antar" ? [o.kurir, o.nomorResi && `resi ${o.nomorResi}`].filter(Boolean).join(", ") : ""], 330, KANAN - 330);
    y = Math.max(kiri, kanan) + 22;

    y = tabel(d, y, [{ judul: "Produk", lebar: 235 }, { judul: "Jumlah", lebar: 84, kanan: true }, { judul: "Harga", lebar: 84, kanan: true }, { judul: "Subtotal", lebar: LEBAR - 403 - 4, kanan: true }],
      item.map((i) => ({ sel: [i.nama, `${i.jumlah} ${i.satuan}`, rupiah(i.harga), rupiah(i.harga * i.jumlah)], ket: [i.varian, i.catatan].filter(Boolean).join(", ") })));

    if (y + 120 > BAWAH) { d.addPage(); y = 34; }
    y += 14;
    const baris = (l: string, n: string, tebal?: boolean) => {
      d.font(tebal ? "tebal" : "biasa").fontSize(tebal ? 13 : 10).fillColor(TINTA);
      d.text(l, 320, y, { width: 110, lineBreak: false }); d.text(n, 430, y, { width: KANAN - 430 - 8, align: "right", lineBreak: false });
      y += tebal ? 24 : 18;
    };
    baris("Subtotal", rupiah(subtotal));
    if (o.pengiriman === "antar") baris("Ongkir", rupiah(o.ongkir ?? 0));
    baris("Total", rupiah(total), true);
    if (dibayar) baris("Sudah dibayar", rupiah(dibayar));
    if (sisa && !batal) baris("Sisa", rupiah(sisa), true);

    if (sisa && !batal) {
      const b = hitungBayar(total, item.some((i) => i.preorder), a);
      const cara = [
        !dibayar && b.jumlah < total ? `${b.jenis} sebesar ${rupiah(b.jumlah)} dibayar dulu, sisanya sebelum pesanan ${o.pengiriman === "antar" ? "dikirim" : "diambil"}.` : "",
        ...a.rekening.filter((r) => r.nomor).map((r) => `${r.bank} ${r.nomor} a.n. ${r.atasNama}`), a.qrisAktif ? `QRIS: ${situs}/qris` : "",
      ].filter(Boolean).map(bersih).join("\n");
      if (cara) {
        d.font("biasa").fontSize(10);
        const h = d.heightOfString(cara, { width: LEBAR - 32, lineGap: 3 }) + 46;
        y += 12;
        if (y + h > BAWAH) { d.addPage(); y = 48; }
        d.roundedRect(KIRI, y, LEBAR, h, 10).fillAndStroke(LATAR, "#eadfd6");
        d.font("tebal").fontSize(11).fillColor(TINTA).text("Pembayaran", KIRI + 16, y + 14);
        d.font("biasa").fontSize(10).text(cara, KIRI + 16, y + 32, { width: LEBAR - 32, lineGap: 3 });
        y += h;
      }
    }
    if (!batal) d.font("biasa").fontSize(10).fillColor(REDUP).text(`Terima kasih sudah memesan di ${bersih(t.nama)}.`, KIRI, Math.min(y + 22, BAWAH - 14), { width: LEBAR });
  });
}

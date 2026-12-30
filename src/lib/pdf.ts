import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import PDFDocument from "pdfkit";
import sharp from "sharp";
import { fotoDari } from "./katalog";
import type { Toko } from "@/payload-types";

export type Dok = PDFKit.PDFDocument;
export const TINTA = "#2b1810", REDUP = "#6b5549", GARIS = "#eadfd6", LATAR = "#fdf8f1", BATANG = "#a35a1f";
export const KIRI = 48, KANAN = 595.28 - 48, LEBAR = KANAN - KIRI, BAWAH = 841.89 - 64;

const font = (n: string) => readFile(path.join(process.cwd(), "src/assets", n));
/** Font di PDF hanya berisi huruf Latin, jadi emoji dan simbol lain dibuang supaya tidak menjadi kotak kosong. */
export const bersih = (s: string) => s.normalize("NFC").replace(/[^\n\u0020-\u007e\u00a0-\u00ff\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026]/gu, "").replace(/ {2,}/g, " ").trim();

export async function buatPdf(judul: string, kaki: string, isi: (d: Dok) => void): Promise<Buffer> {
  const [biasa, tebal, hias] = await Promise.all(["Figtree-Regular.ttf", "Figtree-Bold.ttf", "Gabarito-Bold.ttf"].map(font));
  // font: null supaya pdfkit tidak mencari font bawaannya di server.
  const d = new PDFDocument({ size: "A4", margins: { top: 48, left: KIRI, right: 48, bottom: 0 }, bufferPages: true, font: null as unknown as string, info: { Title: judul } });
  const potong: Buffer[] = [];
  d.on("data", (b: Buffer) => potong.push(b));
  const selesai = new Promise<void>((ya, tidak) => { d.on("end", ya); d.on("error", tidak); });
  d.registerFont("biasa", biasa); d.registerFont("tebal", tebal); d.registerFont("hias", hias);
  d.font("biasa").fontSize(10).fillColor(TINTA);
  isi(d);
  const { count } = d.bufferedPageRange();
  for (let i = 0; i < count; i++) {
    d.switchToPage(i);
    d.font("biasa").fontSize(8.5).fillColor(REDUP);
    d.text(bersih(kaki), KIRI, 841.89 - 42, { width: LEBAR - 90, lineBreak: false });
    d.text(`Halaman ${i + 1} dari ${count}`, KANAN - 90, 841.89 - 42, { width: 90, align: "right", lineBreak: false });
  }
  d.end();
  await selesai;
  return Buffer.concat(potong);
}

/** Logo diubah ke PNG karena PDF tidak menerima WebP. Tanpa logo, dokumen memakai nama toko. */
export async function logoPng(t: Toko) {
  const url = fotoDari(t.logo)?.sedang;
  if (!url) return null;
  try {
    const r = await fetch(new URL(url, `http://127.0.0.1:${process.env.PORT || 3000}`));
    return r.ok ? await sharp(Buffer.from(await r.arrayBuffer())).resize(440, 160, { fit: "inside" }).png().toBuffer() : null;
  } catch { return null; }
}

export function kepalaPdf(d: Dok, t: Toko, logo: Buffer | null, wa: string) {
  if (logo) d.image(logo, KIRI, 44, { fit: [180, 56] });
  else d.font("hias").fontSize(24).fillColor(TINTA).text(bersih(t.nama), KIRI, 46, { width: 270 });
  d.font("biasa").fontSize(9.5).fillColor(REDUP);
  const y = logo ? 108 : d.y + 4;
  d.text([logo && t.nama, t.alamat, wa && `WhatsApp ${wa}`].filter(Boolean).map((x) => bersih(String(x))).join("\n"), KIRI, y, { width: 270, lineGap: 2 });
  return d.y;
}

export const garis = (d: Dok, y: number, warna = GARIS) => d.moveTo(KIRI, y).lineTo(KANAN, y).lineWidth(1).strokeColor(warna).stroke();

type KolomPdf = { judul: string; lebar: number; kanan?: boolean };
/** Tabel yang melanjutkan judul kolomnya di halaman berikut. Mengembalikan posisi setelah baris terakhir. */
export function tabel(d: Dok, y: number, kolom: KolomPdf[], baris: { sel: string[]; ket?: string }[]) {
  const x = (i: number) => KIRI + 8 + kolom.slice(0, i).reduce((t, k) => t + k.lebar, 0);
  const kepala = () => {
    d.rect(KIRI, y, LEBAR, 24).fill("#f7e9d6");
    d.font("tebal").fontSize(9).fillColor(TINTA);
    kolom.forEach((k, i) => d.text(k.judul, x(i), y + 7, { width: k.lebar - 12, align: k.kanan ? "right" : "left", lineBreak: false }));
    y += 24;
  };
  if (y + 60 > BAWAH) { d.addPage(); y = 48; }
  kepala();
  for (const b of baris) {
    d.font("biasa").fontSize(9.5);
    const sel = b.sel.map(bersih), ket = b.ket ? bersih(b.ket) : "";
    const isi = Math.max(...sel.map((s, i) => d.heightOfString(s || " ", { width: kolom[i].lebar - 12 })));
    d.fontSize(8.5);
    const tinggi = isi + (ket ? d.heightOfString(ket, { width: kolom[0].lebar - 12 }) + 2 : 0) + 14;
    if (y + tinggi > BAWAH) { d.addPage(); y = 48; kepala(); }
    d.font("biasa").fontSize(9.5).fillColor(TINTA);
    sel.forEach((s, i) => d.text(s, x(i), y + 7, { width: kolom[i].lebar - 12, align: kolom[i].kanan ? "right" : "left" }));
    if (ket) d.fontSize(8.5).fillColor(REDUP).text(ket, x(0), y + 9 + isi, { width: kolom[0].lebar - 12 });
    y += tinggi;
    garis(d, y);
  }
  return y;
}

export const kirimBerkas = (b: Buffer, jenis: string, nama: string, unduh: boolean) =>
  new Response(new Uint8Array(b), { headers: { "Content-Type": jenis, "Content-Disposition": `${unduh ? "attachment" : "inline"}; filename="${nama}"`, "Cache-Control": "private, no-store" } });

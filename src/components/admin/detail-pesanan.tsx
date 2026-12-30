"use client";
import { ArrowLeft, FileText, MessageCircle, Minus, Plus, ReceiptText } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { simpanPesanan } from "@/lib/aksi-admin";
import { type AturanBayar, linkWa, rupiah, susunInfoBayar } from "@/lib/pesan";
import { STATUS_PESANAN } from "@/lib/status";
import { tanggalPanjang, waktuMasuk } from "@/lib/tanggal";
import type { PermintaanOrder } from "@/payload-types";
import { Kartu, KepalaHalaman, Kolom, Pil, useSimpan } from "./ui";

const angka = (s: string) => Number(s.replace(/\D/g, "")) || 0;

export function DetailPesanan({ o, toko, situs, tplBayar, aturan, invoice }: { invoice: boolean; o: PermintaanOrder; toko: string; situs: string; tplBayar: string; aturan: AturanBayar }) {
  const [s, setS] = useState({
    status: o.status as string, n: o.item.map((i) => i.jumlah), ongkir: String(o.ongkir ?? 0), dibayar: String(o.jumlahDibayar ?? 0), catatan: o.catatanAdmin ?? "", resi: o.nomorResi ?? "",
  });
  const set = (x: Partial<typeof s>) => setS({ ...s, ...x });
  const total = o.item.reduce((t, i, k) => t + i.harga * s.n[k], angka(s.ongkir));
  const { tombol, galat, berubah } = useSimpan(s, () => simpanPesanan(o.id, {
    status: s.status, jumlah: o.item.map((i, k) => ({ id: i.id!, n: s.n[k] })), ongkir: angka(s.ongkir), dibayar: angka(s.dibayar), catatan: s.catatan, resi: s.resi, versi: o.updatedAt,
  }));
  const pesanBayar = susunInfoBayar(tplBayar, { toko, nama: o.nama, nomor: o.nomor || "", total, adaPreorder: o.item.some((i, k) => i.preorder && s.n[k] > 0), situs }, aturan);
  const semuaPre = o.item.every((i) => i.preorder);
  const diambil = o.item.some((i) => (i.stokDiambil ?? 0) > 0);
  const infoStok = semuaPre ? "Semua produk dibuat setelah dipesan, jadi stok tidak dihitung." : diambil ? "Stok produk siap kirim sudah berkurang. Stok dikembalikan jika pesanan ini dibatalkan." : o.status === "batal" ? "Pesanan ini batal, jadi stoknya tidak dikurangi." : "Stok produk siap kirim berkurang saat status diubah ke Dibayar.";
  const wa = "0" + o.nomorWhatsapp.replace(/^62/, "").replace(/(\d{3})(\d{4})(\d+)/, "$1-$2-$3");
  const data: [string, string][] = [["Nama", o.nama], ["Nomor WhatsApp", wa], ["Tanggal", tanggalPanjang(o.tanggal)], ["Pengiriman", o.pengiriman === "antar" ? `Diantar ke ${o.kecamatan}` : "Diambil di toko"]];
  if (o.kurir) data.push(["Kurir", o.kurir]);
  if (o.alamat) data.push(["Alamat", o.alamat]);

  return (
    <>
      <KepalaHalaman judul={o.nomor || "Pesanan"}><Link href="/admin/pesanan" className="tombol-garis"><ArrowLeft aria-hidden size={18} />Kembali</Link>{tombol()}</KepalaHalaman>
      {galat}
      <div className="grid items-start gap-[22px] xl:grid-cols-[1fr_310px]">
        <div className="grid min-w-0 gap-[18px]">
          <Kartu judul="Status" ket={`Masuk ${waktuMasuk(o.createdAt).toLowerCase()}`}>
            <div role="group" aria-label="Ubah status" className="flex flex-wrap gap-2">{STATUS_PESANAN.map(([v, l]) => <Pil key={v} on={s.status === v} pilih={() => set({ status: v })}>{l}</Pil>)}</div>
            <p className="mt-3.5 text-[15px] text-redup">{infoStok}</p>
          </Kartu>
          <Kartu judul="Isi pesanan" ket="Ubah di sini jika ada perubahan yang disepakati lewat chat.">
            {o.item.map((i, k) => (
              <div key={i.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 border-t border-garis py-3">
                <span className="min-w-0 flex-[1_1_200px]"><strong>{i.nama}</strong><br /><span className="text-[15px] break-words text-redup">{[i.varian, i.catatan].filter(Boolean).join(", ")}</span></span>
                <div className="flex items-center rounded-xl border-[1.5px] border-tepi">
                  <button type="button" aria-label={`Kurangi ${i.nama}`} disabled={!s.n[k]} onClick={() => set({ n: s.n.map((v, j) => (j === k ? v - 1 : v)) })} className="grid size-11 place-items-center disabled:opacity-35"><Minus aria-hidden size={18} /></button>
                  <span aria-live="polite" className="min-w-7 text-center font-bold">{s.n[k]}</span>
                  <button type="button" aria-label={`Tambah ${i.nama}`} onClick={() => set({ n: s.n.map((v, j) => (j === k ? v + 1 : v)) })} className="grid size-11 place-items-center"><Plus aria-hidden size={18} /></button>
                </div>
                <strong className="w-24 text-right">{rupiah(i.harga * s.n[k])}</strong>
              </div>
            ))}
            <div className="flex flex-wrap items-end justify-between gap-3.5 border-t border-garis pt-4">
              <div className="flex flex-wrap gap-3">
                <Kolom label="Ongkir (Rp)" className="w-[150px]"><input inputMode="numeric" value={s.ongkir} onChange={(e) => set({ ongkir: e.target.value })} className="kolom" /></Kolom>
                <Kolom label="Sudah dibayar (Rp)" className="w-[150px]"><input inputMode="numeric" value={s.dibayar} onChange={(e) => set({ dibayar: e.target.value })} className="kolom" /></Kolom>
              </div>
              <p className="ml-auto text-right text-[15px] text-redup">Total<br /><strong className="font-judul text-[26px] leading-tight text-tinta">{rupiah(total)}</strong><br />Sisa {rupiah(Math.max(0, total - angka(s.dibayar)))}</p>
            </div>
          </Kartu>
          <Kartu>
            {o.pengiriman === "antar" && <Kolom label="Nomor resi" className="mb-4"><input value={s.resi} onChange={(e) => set({ resi: e.target.value })} className="kolom" /></Kolom>}
            <Kolom label="Catatan admin"><textarea rows={2} value={s.catatan} onChange={(e) => set({ catatan: e.target.value })} placeholder="Misalnya: DP 50% sudah masuk" className="kolom resize-y" /><span className="font-normal text-redup">Tidak terlihat oleh pembeli.</span></Kolom>
          </Kartu>
        </div>
        <Kartu judul="Pembeli">
          <dl className="grid gap-3">{data.map(([k, v]) => <div key={k}><dt className="text-[14px] text-redup">{k}</dt><dd className="font-semibold break-words">{v}</dd></div>)}</dl>
          <a href={linkWa(o.nomorWhatsapp, `Halo ${o.nama}, ini ${toko}. Kami menghubungi tentang pesanan ${o.nomor}.`)} target="_blank" rel="noopener" className="tombol mt-[18px] w-full bg-daun"><MessageCircle aria-hidden size={19} />Buka chat WhatsApp</a>
          <a href={linkWa(o.nomorWhatsapp, pesanBayar)} target="_blank" rel="noopener" className="tombol-garis mt-2.5 w-full"><ReceiptText aria-hidden size={19} />Kirim info pembayaran</a>
          {invoice && (berubah
            ? <button type="button" disabled className="tombol-garis mt-2.5 w-full"><FileText aria-hidden />Simpan dulu untuk membuat invoice</button>
            : <a href={`/admin/pesanan/${o.id}/invoice`} target="_blank" className="tombol-garis mt-2.5 w-full"><FileText aria-hidden />Buat invoice</a>)}
          <details className="mt-3"><summary className="flex min-h-11 items-center text-[15px] font-semibold">Lihat isi info pembayaran</summary><div className="rounded-[16px_16px_4px_16px] bg-[#e2f5e7] p-3.5 text-[15px] break-words whitespace-pre-line">{pesanBayar}</div></details>
        </Kartu>
      </div>
    </>
  );
}

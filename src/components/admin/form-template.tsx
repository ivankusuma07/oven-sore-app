"use client";
import { useRef, useState } from "react";
import { simpanTemplate } from "@/lib/aksi-admin";
import { type AturanBayar, isiTemplate, susunInfoBayar, susunPesanan } from "@/lib/pesan";
import { KepalaHalaman, Kolom, Pil, useSimpan } from "./ui";

const JENIS: [string, string][] = [["keranjang", "Pesan dari keranjang"], ["pesanSekarang", "Pesan sekarang"], ["custom", "Pesanan custom"], ["item", "Isi per produk"], ["bayar", "Info pembayaran"], ["tanyaStok", "Tanya ketersediaan"], ["tanyaUmum", "Tanya umum"]];
const PESAN: [string, string][] = [["Nama toko", "nama_toko"], ["Nama pembeli", "nama_pembeli"], ["No. permintaan", "no_order"], ["Daftar pesanan", "daftar_item"], ["Ongkir", "ongkir"], ["Total", "total"], ["Tanggal", "tanggal"], ["Pengiriman", "pengiriman"], ["Alamat", "alamat"]];
const VAR: Record<string, [string, string][]> = {
  item: [["Nomor urut", "no"], ["Nama produk", "nama_produk"], ["Varian", "varian"], ["Catatan", "catatan"], ["Jumlah", "jumlah"], ["Satuan", "satuan"], ["Harga", "harga"], ["Subtotal", "subtotal"], ["Link produk", "link"]],
  bayar: [["Nama pembeli", "nama_pembeli"], ["No. permintaan", "no_order"], ["Total", "total"], ["Jenis pembayaran", "jenis_bayar"], ["Jumlah bayar", "jumlah_bayar"], ["Rekening", "rekening"], ["Link QRIS", "link_qris"], ["Batas bayar", "batas_bayar"]],
  tanyaStok: [["Nama toko", "nama_toko"], ["Nama produk", "nama_produk"]], tanyaUmum: [["Nama toko", "nama_toko"]],
};

export function FormTemplate({ awal, kunciNomor, toko, situs, aturan }: { awal: Record<string, string>; kunciNomor: boolean; toko: string; situs: string; aturan: AturanBayar }) {
  const [d, setD] = useState(awal);
  const [j, setJ] = useState("keranjang");
  const kotak = useRef<HTMLTextAreaElement>(null);
  const { tombol, galat } = useSimpan(d, () => simpanTemplate(d));
  const sisip = (v: string) => {
    const el = kotak.current!, a = el.selectionStart, b = el.selectionEnd, teks = `{${v}}`;
    setD({ ...d, [j]: d[j].slice(0, a) + teks + d[j].slice(b) });
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + teks.length, a + teks.length); });
  };
  const campur = { nama: "Cookies Campur", varian: "Isi 12", jumlah: 2, satuan: "box", harga: 95000, url: `${situs}/produk/cookies-campur` };
  const custom = { nama: "Kue Ulang Tahun Custom", varian: "20 cm, Cokelat", catatan: 'tulisan "Selamat ulang tahun, Dimas"', jumlah: 1, satuan: "loyang", harga: 350000, url: `${situs}/produk/kue-ulang-tahun-custom` };
  const contoh = j === "bayar" ? susunInfoBayar(d.bayar, { toko, nama: "Rina", nomor: "OS-0142", total: 562000, adaPreorder: true, situs }, aturan)
    : j.startsWith("tanya") ? isiTemplate(d[j], { nama_toko: toko, nama_produk: "Cookies Toples" })
    : susunPesanan({ pesan: j === "item" ? d.keranjang : d[j], item: d.item }, j === "custom" ? [custom] : j === "pesanSekarang" ? [campur] : [campur, custom], { nama_toko: toko, nama_pembeli: "Rina", no_order: "OS-0142", tanggal: "Sabtu, 16 Januari 2027", pengiriman: "Diantar ke Coblong, Kota Bandung", alamat: "Jl. Contoh No. 12, RT 03/RW 05, dekat taman", ongkir: "Rp22.000 (AnterAja Same Day)" }, 22000);
  return (
    <>
      <KepalaHalaman judul="Template WhatsApp">{tombol()}</KepalaHalaman>
      {galat}
      <div role="group" aria-label="Jenis template" className="mb-[18px] flex flex-wrap gap-2">{JENIS.map(([v, l]) => <Pil key={v} on={j === v} pilih={() => setJ(v)}>{l}</Pil>)}</div>
      <div className="grid items-start gap-[26px] xl:grid-cols-[1fr_380px]">
        <section className="kartu grid min-w-0 gap-4 p-5">
          <Kolom label="Nomor WhatsApp tujuan"><input inputMode="tel" disabled={kunciNomor} value={d.nomor} onChange={(e) => setD({ ...d, nomor: e.target.value })} placeholder="0812-3456-7890" className="kolom" />
            <span className="font-normal text-redup">{kunciNomor ? "Hanya bisa diubah oleh pemilik toko." : d.nomor ? "Semua tombol WhatsApp di website memakai nomor ini." : "Belum diisi. Untuk sementara, WhatsApp meminta pembeli memilih kontak sendiri."}</span></Kolom>
          <Kolom label="Isi pesan"><textarea ref={kotak} rows={13} value={d[j]} onChange={(e) => setD({ ...d, [j]: e.target.value })} className="kolom resize-y" /></Kolom>
          <div><p className="mb-2 text-[15px]">Tekan untuk menyisipkan data otomatis di posisi kursor:</p><div className="flex flex-wrap gap-2">{(VAR[j] ?? PESAN).map(([l, v]) => <button key={v} type="button" onClick={() => sisip(v)} className="min-h-11 rounded-[10px] bg-madu px-3 text-[15px] font-semibold">{l}</button>)}</div></div>
          <p className="text-[14px] text-redup">Baris yang datanya kosong, seperti catatan, otomatis tidak ikut terkirim.</p>
        </section>
        <aside><h2 className="mb-2.5 text-[16px]">{j === "bayar" ? "Contoh pesan ke pembeli" : "Contoh pesan yang diterima toko"}</h2><div className="rounded-[18px_18px_4px_18px] bg-[#e2f5e7] p-4 text-[15px] break-words whitespace-pre-line">{contoh}</div></aside>
      </div>
    </>
  );
}

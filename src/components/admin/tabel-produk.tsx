"use client";
import { Pencil, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { BarisProduk } from "@/lib/admin-data";
import { ubahProduk } from "@/lib/aksi-admin";
import { KepalaHalaman, Saklar } from "./ui";

const status = (b: BarisProduk) => (b.habis || b.stokNol ? "Habis" : b.siap ? "Pre-order" : "Tersedia");
const WARNA: Record<string, string> = { Tersedia: "bg-[#d8f0df] text-[#0b4d2d]", "Pre-order": "bg-madu", Habis: "bg-[#e9e2dc] text-[#4e3b30]" };

export function TabelProduk({ awal }: { awal: BarisProduk[] }) {
  const router = useRouter();
  const [baris, setBaris] = useState(awal);
  useEffect(() => setBaris(awal), [awal]);
  const [cari, setCari] = useState("");
  const [saring, setSaring] = useState("Semua");
  const [galat, setGalat] = useState("");
  const lihat = baris.filter((b) => (saring === "Semua" || status(b) === saring) && b.nama.toLowerCase().includes(cari.trim().toLowerCase()));
  const ubah = async (b: BarisProduk, d: { habis?: boolean; tampil?: boolean }) => {
    setGalat("");
    setBaris((l) => l.map((x) => (x.id === b.id ? { ...x, ...d } : x)));
    const h = await ubahProduk(b.id, d).catch(() => ({ ok: false as const, pesan: "Server tidak terjangkau. Coba lagi." }));
    if (!h.ok) { setGalat(h.pesan); setBaris((l) => l.map((x) => (x.id === b.id ? b : x))); } else router.refresh();
  };
  const th = "border-b border-garis bg-latar px-3.5 py-3 text-left text-[14px] font-semibold text-redup", td = "border-b border-garis px-3.5 py-2.5 text-[15px]";
  return (
    <>
      <KepalaHalaman judul="Produk"><Link href="/admin/produk/baru" className="tombol"><Plus aria-hidden size={20} />Tambah produk</Link></KepalaHalaman>
      {galat && <p role="alert" className="mb-4 rounded-xl bg-[#f6dfe2] px-4 py-3 font-semibold text-beri">{galat}</p>}
      <div className="kartu overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 p-3.5">
          <input type="search" aria-label="Cari produk" placeholder="Cari nama produk" value={cari} onChange={(e) => setCari(e.target.value)} className="kolom flex-[1_1_220px]" />
          <div role="group" aria-label="Status" className="flex flex-wrap gap-1.5">{["Semua", "Tersedia", "Pre-order", "Habis"].map((x) => <button key={x} type="button" aria-pressed={saring === x} onClick={() => setSaring(x)} className={`min-h-11 rounded-[10px] px-3.5 text-[15px] font-semibold ${saring === x ? "bg-madu" : ""}`}>{x}</button>)}</div>
        </div>
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[740px] border-separate border-spacing-0 border-t border-garis">
            <thead><tr><th scope="col" className={th}>Produk</th><th scope="col" className={th}>Harga</th><th scope="col" className={th}>Status</th><th scope="col" className={th}>Tampil</th><th className={th}><span className="sr-only">Tindakan</span></th></tr></thead>
            <tbody>
              {lihat.map((b) => (
                <tr key={b.id}>
                  <th scope="row" className={`${td} text-left font-normal`}><span className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {b.foto ? <img src={b.foto} alt="" className="size-[52px] rounded-[10px] object-cover" /> : <span className="size-[52px] rounded-[10px] bg-adonan" />}
                    <span><strong>{b.nama}</strong><br /><span className="text-[14px] text-redup">{b.kategori}, {b.varian} varian</span></span></span></th>
                  <td className={td}>{b.harga}</td>
                  <td className={td}><button type="button" disabled={b.stokNol && !b.habis} title={b.stokNol && !b.habis ? "Isi stoknya lewat tombol Ubah" : undefined} aria-label={`Ganti status ${b.nama}, sekarang ${status(b)}`} onClick={() => ubah(b, { habis: !b.habis })} className="min-h-11"><span className={`lencana ${WARNA[status(b)]}`}>{status(b)}</span></button></td>
                  <td className={td}><Saklar on={b.tampil} label={`Tampilkan ${b.nama}`} ubah={(tampil) => ubah(b, { tampil })} /></td>
                  <td className={td}><Link href={`/admin/produk/${b.id}`} aria-label={`Ubah ${b.nama}`} className="tombol-garis"><Pencil aria-hidden size={16} />Ubah</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="p-3.5 text-[14px] text-redup">{lihat.length} produk. Tekan status untuk menandai habis atau tersedia lagi.</p>
      </div>
    </>
  );
}

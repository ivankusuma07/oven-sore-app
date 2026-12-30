"use client";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { simpanKategori } from "@/lib/aksi-kelola";
import type { FotoIsi } from "@/lib/jenis-seksi";
import { FotoPilih } from "./foto-pilih";
import { Kartu, KepalaHalaman, Kolom, Saklar, useSimpan } from "./ui";
import { DaftarUrut, kunciBaru } from "./urutkan";

type K = { k: string; id?: number; nama: string; deskripsi: string; tampil: boolean; foto: FotoIsi[]; jumlah: number };

export function FormKategori({ awal }: { awal: K[] }) {
  const [l, setL] = useState(awal);
  const [buka, setBuka] = useState<string | null>(null);
  const hapus = awal.flatMap((x) => (x.id && !l.some((y) => y.id === x.id) ? [x.id] : []));
  const { tombol, galat } = useSimpan(l, () => simpanKategori(l.map((x) => ({ id: x.id, nama: x.nama, deskripsi: x.deskripsi, tampil: x.tampil, foto: x.foto[0]?.id ?? null })), hapus));
  const ubah = (k: string, f: (x: K) => Partial<K>) => setL((s) => s.map((y) => (y.k === k ? { ...y, ...f(y) } : y)));
  return (
    <>
      <KepalaHalaman judul="Kategori">{tombol()}</KepalaHalaman>
      {galat}
      <div className="max-w-3xl">
        <Kartu judul="Kategori produk" ket="Seret pegangan untuk mengatur urutan. Kategori yang dimatikan disembunyikan bersama produknya.">
          <DaftarUrut isi={l} ubah={setL} nama={(x) => x.nama || "kategori baru"}>
            {(x, _, pegangan) => (
              <>
                <div className="flex items-center gap-1.5 py-1.5">
                  {pegangan}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {x.foto[0] && <img src={x.foto[0].url} alt="" className="size-11 flex-none rounded-lg object-cover" />}
                  <span className={`min-w-0 flex-1 pl-1 leading-tight ${x.tampil ? "" : "text-redup"}`}><strong>{x.nama || "Kategori baru"}</strong><br /><span className="text-[14px] text-redup">{x.jumlah} produk</span></span>
                  <button type="button" aria-label={`Ubah ${x.nama || "kategori baru"}`} aria-expanded={buka === x.k} onClick={() => setBuka(buka === x.k ? null : x.k)} className="tombol-ikon aria-expanded:bg-madu"><Pencil aria-hidden size={18} /></button>
                  <Saklar on={x.tampil} label={`Tampilkan kategori ${x.nama}`} ubah={(tampil) => ubah(x.k, () => ({ tampil }))} />
                </div>
                {buka === x.k && (
                  <div className="grid gap-4 pt-2 pb-5">
                    <Kolom label="Nama kategori"><input value={x.nama} onChange={(e) => { const nama = e.target.value; ubah(x.k, () => ({ nama })); }} className="kolom" /></Kolom>
                    <Kolom label="Deskripsi"><textarea rows={2} value={x.deskripsi} onChange={(e) => { const deskripsi = e.target.value; ubah(x.k, () => ({ deskripsi })); }} className="kolom resize-y" /></Kolom>
                    <fieldset><legend className="mb-1.5 text-[14px] font-semibold">Foto</legend><FotoPilih foto={x.foto} alt={x.nama || "Kategori"} ubah={(f) => ubah(x.k, (y) => ({ foto: f(y.foto) }))} /></fieldset>
                    {x.jumlah > 0 ? <p className="text-[14px] text-redup">Kategori ini bisa dihapus setelah {x.jumlah} produknya dipindahkan ke kategori lain.</p>
                      : <button type="button" onClick={() => setL((s) => s.filter((y) => y.k !== x.k))} className="tombol-garis justify-self-start"><Trash2 aria-hidden />Hapus kategori</button>}
                  </div>
                )}
              </>
            )}
          </DaftarUrut>
          <button type="button" onClick={() => { const k = kunciBaru(); setL((s) => [...s, { k, nama: "", deskripsi: "", tampil: true, foto: [], jumlah: 0 }]); setBuka(k); }} className="tombol-garis mt-3"><Plus aria-hidden />Tambah kategori</button>
        </Kartu>
      </div>
    </>
  );
}

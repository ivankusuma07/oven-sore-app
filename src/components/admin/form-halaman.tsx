"use client";
import { ArrowLeft, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { PilihanProduk } from "@/lib/admin-data";
import { hapusHalaman, type IsiHalaman, simpanHalaman } from "@/lib/aksi-kelola";
import { EditorSeksi } from "./editor-seksi";
import { Kartu, KepalaHalaman, Kolom, Saklar, TombolHapus, useSimpan } from "./ui";

export function FormHalaman({ awal, produk }: { awal: IsiHalaman; produk: PilihanProduk }) {
  const [d, setD] = useState(awal);
  const [seksi, setSeksi] = useState(awal.seksi);
  const set = (x: Partial<IsiHalaman>) => setD((y) => ({ ...y, ...x }));
  const isi = { ...d, seksi };
  const { tombol, galat } = useSimpan(isi, () => simpanHalaman(isi), awal.id ? undefined : (h) => `/admin/halaman/${h.id}`);
  return (
    <>
      <KepalaHalaman judul={awal.id ? "Ubah halaman" : "Tambah halaman"}><Link href="/admin/halaman" className="tombol-garis"><ArrowLeft aria-hidden />Kembali</Link>{tombol()}</KepalaHalaman>
      {galat}
      <div className="grid max-w-3xl gap-5">
        <Kartu judul="Informasi halaman" kanan={<label className="flex items-center gap-2 text-[15px] font-semibold"><span aria-hidden>{d.terbit ? "Terbit" : "Draf"}</span><Saklar on={d.terbit} label="Terbitkan halaman" ubah={(terbit) => set({ terbit })} /></label>}>
          <div className="grid gap-4">
            <Kolom label="Judul halaman"><input value={d.judul} onChange={(e) => set({ judul: e.target.value })} className="kolom" /></Kolom>
            <Kolom label="Alamat halaman"><input value={d.slug} onChange={(e) => set({ slug: e.target.value })} placeholder="Kosongkan supaya dibuat dari judul" autoCapitalize="none" className="kolom" /></Kolom>
            {awal.id && <p className="-mt-2 text-[14px] text-redup">Kalau alamatnya diubah, sesuaikan juga menu yang menuju ke <strong>/{awal.slug}</strong>.</p>}
            <Kolom label="Deskripsi"><textarea rows={2} value={d.deskripsi} onChange={(e) => set({ deskripsi: e.target.value })} className="kolom resize-y" /></Kolom>
            <p className="-mt-2 text-[14px] text-redup">Deskripsi tampil di hasil pencarian Google dan saat link dibagikan.</p>
            {awal.id && awal.terbit && <a href={`/${awal.slug}`} target="_blank" className="tombol-garis justify-self-start"><ExternalLink aria-hidden />Lihat halaman</a>}
          </div>
        </Kartu>
        <EditorSeksi judul="Isi halaman" seksi={seksi} setSeksi={setSeksi} produk={produk} />
        {awal.id && <TombolHapus teks="Hapus halaman" tanya={`Hapus halaman ${awal.judul}?`} hapus={() => hapusHalaman(awal.id!)} ke="/admin/halaman" />}
      </div>
    </>
  );
}

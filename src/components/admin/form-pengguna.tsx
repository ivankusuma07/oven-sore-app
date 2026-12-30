"use client";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { hapusPengguna, type IsiPengguna, simpanPengguna } from "@/lib/aksi-kelola";
import { Dropdown } from "../dropdown";
import { Kartu, KepalaHalaman, Kolom, TombolHapus, useSimpan } from "./ui";

export function FormPengguna({ awal, sendiri }: { awal: IsiPengguna; sendiri: boolean }) {
  const [d, setD] = useState(awal);
  const set = (x: Partial<IsiPengguna>) => setD((y) => ({ ...y, ...x }));
  const { tombol, galat } = useSimpan(d, () => simpanPengguna(d), awal.id ? undefined : () => "/admin/pengguna");
  return (
    <>
      <KepalaHalaman judul={awal.id ? "Ubah pengguna" : "Tambah pengguna"}><Link href="/admin/pengguna" className="tombol-garis"><ArrowLeft aria-hidden />Kembali</Link>{tombol()}</KepalaHalaman>
      {galat}
      <div className="grid max-w-2xl gap-5">
        <Kartu>
          <div className="grid gap-4">
            <Kolom label="Nama"><input value={d.nama} onChange={(e) => set({ nama: e.target.value })} autoComplete="off" className="kolom" /></Kolom>
            <Kolom label="Email untuk masuk"><input type="email" value={d.email} onChange={(e) => set({ email: e.target.value })} autoComplete="off" className="kolom" /></Kolom>
            {sendiri ? <p className="text-[15px]"><strong>Peran:</strong> Pemilik. Peranmu sendiri tidak bisa diubah.</p>
              : <Dropdown label="Peran" nilai={d.peran} opsi={[["staf", "Staf"], ["pemilik", "Pemilik"]]} ubah={(peran) => set({ peran })} />}
            <p className="-mt-2 text-[14px] text-redup">Staf mengurus pesanan, produk, dan kategori. Pemilik bisa mengubah semuanya, termasuk pembayaran dan pengguna.</p>
            <Kolom label={awal.id ? "Kata sandi baru" : "Kata sandi"}><input type="password" value={d.sandi} onChange={(e) => set({ sandi: e.target.value })} autoComplete="new-password" className="kolom" /></Kolom>
            <p className="-mt-2 text-[14px] text-redup">Minimal 10 karakter.{awal.id && " Kosongkan jika tidak diganti. Kalau diganti, perangkat lain yang memakai akun ini akan keluar."}</p>
          </div>
        </Kartu>
        {awal.id && !sendiri && <TombolHapus teks="Hapus pengguna" tanya={`Hapus akun ${awal.nama}?`} hapus={() => hapusPengguna(awal.id!)} ke="/admin/pengguna" />}
      </div>
    </>
  );
}

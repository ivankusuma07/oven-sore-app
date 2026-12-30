"use client";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { type IsiToko, simpanToko } from "@/lib/aksi-kelola";
import type { FotoIsi } from "@/lib/jenis-seksi";
import { FotoPilih } from "./foto-pilih";
import { Kartu, KepalaHalaman, Kolom, Terkunci, useSimpan } from "./ui";
import { DaftarUrut, kunciBaru } from "./urutkan";

type D = Omit<IsiToko, "logo" | "fotoBagikan" | "jamBuka" | "mediaSosial"> & { logo: FotoIsi[]; fotoBagikan: FotoIsi[]; jamBuka: { k: string; hari: string; jam: string }[]; mediaSosial: { k: string; nama: string; link: string }[] };

export function FormToko({ awal, kunci }: { awal: D; kunci: boolean }) {
  const [d, setD] = useState(awal);
  const set = (x: Partial<D>) => setD((y) => ({ ...y, ...x }));
  const { tombol, galat } = useSimpan(d, () => simpanToko({ ...d, logo: d.logo[0]?.id ?? null, fotoBagikan: d.fotoBagikan[0]?.id ?? null }));
  const jam = (k: string, x: Partial<D["jamBuka"][number]>) => setD((y) => ({ ...y, jamBuka: y.jamBuka.map((j) => (j.k === k ? { ...j, ...x } : j)) }));
  const sosial = (k: string, x: Partial<D["mediaSosial"][number]>) => setD((y) => ({ ...y, mediaSosial: y.mediaSosial.map((j) => (j.k === k ? { ...j, ...x } : j)) }));
  const warna = (label: string, nama: "warnaUtama" | "warnaAksen") => (
    <div className="flex items-end gap-2">
      <Kolom label={label} className="flex-1"><input value={d[nama]} onChange={(e) => set({ [nama]: e.target.value })} spellCheck={false} className="kolom" /></Kolom>
      <input type="color" aria-label={`Pilih ${label.toLowerCase()}`} value={/^#[0-9a-f]{6}$/i.test(d[nama]) ? d[nama] : "#ffffff"} onChange={(e) => set({ [nama]: e.target.value })} className="size-12 flex-none cursor-pointer rounded-xl border-[1.5px] border-tepi bg-white p-1" />
    </div>
  );
  return (
    <>
      <KepalaHalaman judul="Pengaturan toko">{!kunci && tombol()}</KepalaHalaman>
      {galat}
      {kunci && <Terkunci>Pengaturan toko hanya bisa diubah oleh pemilik toko.</Terkunci>}
      <fieldset disabled={kunci} className="grid max-w-3xl gap-5">
        <Kartu judul="Identitas">
          <div className="grid gap-4">
            <Kolom label="Nama toko"><input value={d.nama} onChange={(e) => set({ nama: e.target.value })} className="kolom" /></Kolom>
            <fieldset><legend className="mb-1.5 text-[14px] font-semibold">Logo</legend><FotoPilih pas teks="Unggah logo" foto={d.logo} alt={`Logo ${d.nama}`} ubah={(f) => setD((y) => ({ ...y, logo: f(y.logo) }))} /><p className="mt-1.5 text-[14px] text-redup">Tanpa logo, website menampilkan nama toko.</p></fieldset>
            <div className="grid gap-4 sm:grid-cols-2">{warna("Warna latar utama", "warnaUtama")}{warna("Warna tombol", "warnaAksen")}</div>
          </div>
        </Kartu>
        <Kartu judul="Saat link dibagikan" ket="Yang terlihat di WhatsApp, media sosial, dan hasil pencarian.">
          <div className="grid gap-4">
            <Kolom label="Judul"><input value={d.judulBagikan} onChange={(e) => set({ judulBagikan: e.target.value })} className="kolom" /></Kolom>
            <Kolom label="Deskripsi"><textarea rows={2} value={d.deskripsi} onChange={(e) => set({ deskripsi: e.target.value })} className="kolom resize-y" /></Kolom>
            <fieldset><legend className="mb-1.5 text-[14px] font-semibold">Gambar</legend><FotoPilih foto={d.fotoBagikan} alt={d.judulBagikan || d.nama} ubah={(f) => setD((y) => ({ ...y, fotoBagikan: f(y.fotoBagikan) }))} /></fieldset>
          </div>
        </Kartu>
        <Kartu judul="Lokasi">
          <div className="grid gap-4">
            <Kolom label="Alamat toko"><textarea rows={2} value={d.alamat} onChange={(e) => set({ alamat: e.target.value })} className="kolom resize-y" /></Kolom>
            <Kolom label="Link Google Maps"><input inputMode="url" value={d.linkPeta} placeholder="https://maps.app.goo.gl/..." onChange={(e) => set({ linkPeta: e.target.value })} className="kolom" /></Kolom>
          </div>
        </Kartu>
        <Kartu judul="Jam buka">
          <DaftarUrut isi={d.jamBuka} ubah={(jamBuka) => set({ jamBuka })} nama={(x) => x.hari || "jam buka baru"}>
            {(x, _, pegangan) => (
              <div className="flex flex-wrap items-end gap-2 py-3">
                {pegangan}
                <Kolom label="Hari" className="flex-[1_1_110px]"><input value={x.hari} placeholder="Senin sampai Jumat" onChange={(e) => jam(x.k, { hari: e.target.value })} className="kolom" /></Kolom>
                <Kolom label="Jam" className="flex-[1_1_110px]"><input value={x.jam} placeholder="09.00 sampai 18.00" onChange={(e) => jam(x.k, { jam: e.target.value })} className="kolom" /></Kolom>
                <button type="button" aria-label={`Hapus jam buka ${x.hari}`} onClick={() => setD((y) => ({ ...y, jamBuka: y.jamBuka.filter((j) => j.k !== x.k) }))} className="tombol-ikon"><Trash2 aria-hidden size={18} /></button>
              </div>
            )}
          </DaftarUrut>
          <button type="button" onClick={() => { const k = kunciBaru(); setD((y) => ({ ...y, jamBuka: [...y.jamBuka, { k, hari: "", jam: "" }] })); }} className="tombol-garis mt-3"><Plus aria-hidden />Tambah jam buka</button>
        </Kartu>
        <Kartu judul="Media sosial" ket="Tampil di bagian bawah website.">
          <DaftarUrut isi={d.mediaSosial} ubah={(mediaSosial) => set({ mediaSosial })} nama={(x) => x.nama || "media sosial baru"}>
            {(x, _, pegangan) => (
              <div className="flex flex-wrap items-end gap-2 py-3">
                {pegangan}
                <Kolom label="Nama" className="flex-[1_1_100px]"><input value={x.nama} placeholder="Instagram" onChange={(e) => sosial(x.k, { nama: e.target.value })} className="kolom" /></Kolom>
                <Kolom label="Link" className="flex-[2_1_140px]"><input inputMode="url" value={x.link} placeholder="https://instagram.com/..." onChange={(e) => sosial(x.k, { link: e.target.value })} className="kolom" /></Kolom>
                <button type="button" aria-label={`Hapus ${x.nama || "media sosial"}`} onClick={() => setD((y) => ({ ...y, mediaSosial: y.mediaSosial.filter((j) => j.k !== x.k) }))} className="tombol-ikon"><Trash2 aria-hidden size={18} /></button>
              </div>
            )}
          </DaftarUrut>
          <button type="button" onClick={() => { const k = kunciBaru(); setD((y) => ({ ...y, mediaSosial: [...y.mediaSosial, { k, nama: "", link: "" }] })); }} className="tombol-garis mt-3"><Plus aria-hidden />Tambah media sosial</button>
        </Kartu>
      </fieldset>
    </>
  );
}

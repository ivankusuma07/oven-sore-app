"use client";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { hapusProduk, type IsiProduk, simpanProduk } from "@/lib/aksi-admin";
import { rupiah } from "@/lib/pesan";
import { Dropdown } from "../dropdown";
import { FotoPilih } from "./foto-pilih";
import { Kartu, KepalaHalaman, Kolom, TombolHapus, useSimpan } from "./ui";

type F = { id: number; url: string };

export function FormProduk({ awal, foto: fotoAwal, kategori }: { awal: IsiProduk; foto: F[]; kategori: { id: number; nama: string }[] }) {
  const [d, setD] = useState(awal);
  const [foto, setFoto] = useState(fotoAwal);
  const set = (x: Partial<IsiProduk>) => setD((y) => ({ ...y, ...x }));
  const isi = { ...d, foto: foto.map((f) => f.id) };
  const { tombol, galat } = useSimpan(isi, () => simpanProduk(isi), awal.id ? undefined : (h) => `/admin/produk/${h.id}`);
  const ubahV = (i: number, x: Partial<IsiProduk["varian"][number]>) => set({ varian: d.varian.map((v, j) => (j === i ? { ...v, ...x } : v)) });
  const ubahA = (i: number, x: Partial<IsiProduk["atribut"][number]>) => set({ atribut: d.atribut.map((v, j) => (j === i ? { ...v, ...x } : v)) });
  const harga = d.varian.map((v) => Number(v.harga)).filter(Boolean);
  const siap = Number(d.siap) || 0;

  return (
    <>
      <KepalaHalaman judul={awal.id ? "Ubah produk" : "Tambah produk"}><Link href="/admin/produk" className="tombol-garis"><ArrowLeft aria-hidden size={18} />Kembali</Link>{tombol()}</KepalaHalaman>
      {galat}
      <div className="grid items-start gap-[22px] xl:grid-cols-[1fr_290px]">
        <div className="grid min-w-0 gap-[18px]">
          <Kartu judul="Foto">
            <FotoPilih banyak foto={foto} alt={d.nama || "Foto produk"} ubah={setFoto} />
          </Kartu>
          <Kartu judul="Informasi produk">
            <div className="grid gap-4">
              <Kolom label="Nama produk"><input value={d.nama} onChange={(e) => set({ nama: e.target.value })} className="kolom" /></Kolom>
              <Kolom label="Deskripsi"><textarea rows={2} value={d.deskripsi} onChange={(e) => set({ deskripsi: e.target.value })} className="kolom resize-y" /></Kolom>
              <div className="grid gap-3.5 sm:grid-cols-2">
                <Dropdown label="Kategori" nilai={d.kategori} opsi={kategori.map((k) => [k.id, k.nama] as const)} ubah={(v) => set({ kategori: v })} />
                <Kolom label="Satuan jual"><input value={d.satuan} onChange={(e) => set({ satuan: e.target.value })} placeholder="box, toples, loyang" className="kolom" /></Kolom>
              </div>
            </div>
          </Kartu>
          <Kartu judul="Varian dan harga">
            <div className="grid gap-3">
              {d.varian.map((v, i) => (
                <div key={v.id ?? `b${i}`} className="grid grid-cols-2 items-end gap-2.5 sm:grid-cols-[2fr_2fr_1fr_auto]">
                  <Kolom label="Nama varian"><input value={v.nama} onChange={(e) => ubahV(i, { nama: e.target.value })} className="kolom" /></Kolom>
                  <Kolom label="Harga (Rp)"><input inputMode="numeric" value={v.harga} onChange={(e) => ubahV(i, { harga: e.target.value.replace(/\D/g, "") })} className="kolom" /></Kolom>
                  <Kolom label="Stok"><input inputMode="numeric" value={v.stok} onChange={(e) => ubahV(i, { stok: e.target.value.replace(/\D/g, "") })} className="kolom" /></Kolom>
                  <button type="button" aria-label={`Hapus varian ${v.nama}`} onClick={() => set({ varian: d.varian.filter((_, j) => j !== i) })} className="tombol-garis"><Trash2 aria-hidden size={17} />Hapus</button>
                </div>
              ))}
              <button type="button" onClick={() => set({ varian: [...d.varian, { nama: "", harga: "", stok: "" }] })} className="tombol-garis justify-self-start"><Plus aria-hidden size={18} />Tambah varian</button>
            </div>
            <p className="mt-3 text-[14px] text-redup">Varian dengan stok 0 otomatis tampil habis. Kosongkan stok untuk produk yang dibuat setelah dipesan.</p>
          </Kartu>
          <Kartu judul="Atribut" ket="Keterangan bebas, misalnya rasa atau bahan.">
            <div className="grid gap-3">
              {d.atribut.map((a, i) => (
                <div key={i} className="grid items-end gap-2.5 border-t border-garis pt-3 sm:grid-cols-[1fr_2fr_auto]">
                  <Kolom label="Nama"><input value={a.nama} onChange={(e) => ubahA(i, { nama: e.target.value })} placeholder="Rasa" className="kolom" /></Kolom>
                  <Kolom label={a.dipilihPembeli ? "Pilihan, pisahkan dengan koma" : "Isi"}><input value={a.isi} onChange={(e) => ubahA(i, { isi: e.target.value })} placeholder="Cokelat, Vanila" className="kolom" /></Kolom>
                  <button type="button" aria-label={`Hapus atribut ${a.nama}`} onClick={() => set({ atribut: d.atribut.filter((_, j) => j !== i) })} className="tombol-garis"><Trash2 aria-hidden size={17} />Hapus</button>
                  <label className="flex min-h-11 items-center gap-2.5 text-[15px] font-semibold sm:col-span-3"><input type="checkbox" checked={a.dipilihPembeli} onChange={(e) => ubahA(i, { dipilihPembeli: e.target.checked })} className="size-5 accent-daun" />Pembeli harus memilih salah satu</label>
                </div>
              ))}
              <button type="button" onClick={() => set({ atribut: [...d.atribut, { nama: "", isi: "", dipilihPembeli: false }] })} className="tombol-garis justify-self-start"><Plus aria-hidden size={18} />Tambah atribut</button>
            </div>
          </Kartu>
          <Kartu judul="Pemesanan">
            <div className="grid gap-3.5 sm:grid-cols-2">
              <Kolom label="Minimum order"><input inputMode="numeric" value={d.min} onChange={(e) => set({ min: e.target.value })} className="kolom" /></Kolom>
              <Kolom label="Waktu membuat (hari)"><input inputMode="numeric" value={d.siap} onChange={(e) => set({ siap: e.target.value })} className="kolom" /></Kolom>
              <p className="text-[14px] text-redup sm:col-span-2">Isi 0 jika produk siap kirim. Selain itu, pembeli hanya bisa memilih tanggal setelah waktu ini.</p>
              <Kolom label="Berat kirim per satuan (gram)"><input inputMode="numeric" value={d.berat} onChange={(e) => set({ berat: e.target.value })} className="kolom" /></Kolom>
              <Dropdown label="Layanan kirim" nilai={d.layanan} opsi={[["semua", "Semua layanan"], ["sameday", "Hanya hari yang sama"]]} ubah={(v) => set({ layanan: v })} />
              <label className="flex min-h-11 items-center gap-2.5 text-[15px] font-semibold sm:col-span-2"><input type="checkbox" checked={d.custom} onChange={(e) => set({ custom: e.target.checked })} className="size-5 accent-daun" />Pesanan custom, pakai template pesan khusus</label>
              {d.custom && <Kolom label="Nama kolom catatan pembeli" className="sm:col-span-2"><input value={d.labelCatatan} onChange={(e) => set({ labelCatatan: e.target.value })} placeholder="Tulisan di kue" className="kolom" /></Kolom>}
            </div>
          </Kartu>
          {awal.id && <TombolHapus teks="Hapus produk" tanya={`Hapus ${awal.nama} dan semua variannya?`} hapus={() => hapusProduk(awal.id!)} ke="/admin/produk" />}
        </div>
        <aside className="max-w-[340px]">
          <h2 className="mb-2.5 text-[16px]">Yang dilihat pembeli</h2>
          <div className="kartu p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {foto[0] && <img src={foto[0].url} alt="" className="mb-3 aspect-square w-full rounded-[14px] object-cover" />}
            <div className="flex flex-col items-start gap-1.5">
              <strong className="text-[18px]">{d.nama || "Nama produk"}</strong>
              <span>{harga.length ? `${new Set(harga).size > 1 ? "Mulai " : ""}${rupiah(Math.min(...harga))}${d.satuan && `/${d.satuan}`}` : "Isi harga dulu"}</span>
              <span className={`lencana ${siap ? "bg-madu" : "bg-[#d8f0df] text-[#0b4d2d]"}`}>{siap ? `Pesan H-${siap}` : "Siap kirim"}</span>
              <span className="text-[15px] text-redup">{d.deskripsi}</span>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}

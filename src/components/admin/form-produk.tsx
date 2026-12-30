"use client";
import { ArrowLeft, ImagePlus, LoaderCircle, Plus, Star, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { hapusProduk, type IsiProduk, simpanProduk, unggahFoto } from "@/lib/aksi-admin";
import { rupiah } from "@/lib/pesan";
import { Kartu, KepalaHalaman, Kolom, useSimpan } from "./ui";

type F = { id: number; url: string };

export function FormProduk({ awal, foto: fotoAwal, kategori }: { awal: IsiProduk; foto: F[]; kategori: { id: number; nama: string }[] }) {
  const router = useRouter();
  const [d, setD] = useState(awal);
  const [foto, setFoto] = useState(fotoAwal);
  const [unggah, setUnggah] = useState(false);
  const [pesan, setPesan] = useState("");
  const [yakin, setYakin] = useState(false);
  const set = (x: Partial<IsiProduk>) => setD({ ...d, ...x });
  const isi = { ...d, foto: foto.map((f) => f.id) };
  const { tombol, galat } = useSimpan(isi, () => simpanProduk(isi), awal.id ? undefined : (h) => router.push(`/admin/produk/${h.id}`));
  const ubahV = (i: number, x: Partial<IsiProduk["varian"][number]>) => set({ varian: d.varian.map((v, j) => (j === i ? { ...v, ...x } : v)) });
  const ubahA = (i: number, x: Partial<IsiProduk["atribut"][number]>) => set({ atribut: d.atribut.map((v, j) => (j === i ? { ...v, ...x } : v)) });
  const harga = d.varian.map((v) => Number(v.harga)).filter(Boolean);
  const siap = Number(d.siap) || 0;

  async function pilihFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const berkas = [...(e.target.files ?? [])];
    e.target.value = "";
    if (!berkas.length) return;
    setUnggah(true); setPesan("");
    // Satu per satu, supaya foto besar dari HP tidak melewati batas ukuran kiriman.
    for (const b of berkas) {
      const form = new FormData();
      form.append("foto", b); form.append("alt", d.nama || "Foto produk");
      const h = await unggahFoto(form).catch(() => ({ ok: false as const, pesan: "Foto gagal diunggah. Coba lagi." }));
      if (h.ok) setFoto((l) => [...l, ...h.foto]);
      else { setPesan(h.pesan); break; }
    }
    setUnggah(false);
  }

  return (
    <>
      <KepalaHalaman judul={awal.id ? "Ubah produk" : "Tambah produk"}><Link href="/admin/produk" className="tombol-garis"><ArrowLeft aria-hidden size={18} />Kembali</Link>{tombol()}</KepalaHalaman>
      {galat}
      <div className="grid items-start gap-[22px] xl:grid-cols-[1fr_290px]">
        <div className="grid min-w-0 gap-[18px]">
          <Kartu judul="Foto">
            <div className="grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-3">
              {foto.map((f, i) => (
                <div key={f.id}>
                  <div className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={f.url} alt={`Foto ${i + 1}`} className="aspect-square w-full rounded-xl object-cover" />
                    <button type="button" aria-label={`Hapus foto ${i + 1}`} onClick={() => setFoto(foto.filter((x) => x.id !== f.id))} className="absolute top-1 right-1 grid size-9 place-items-center rounded-full bg-tinta text-white"><X aria-hidden size={17} /></button>
                  </div>
                  {i === 0 ? <span className="text-[14px] text-redup">Foto utama</span> : <button type="button" onClick={() => setFoto([f, ...foto.filter((x) => x.id !== f.id)])} className="flex min-h-9 items-center gap-1 text-[14px] font-semibold"><Star aria-hidden size={14} />Jadikan utama</button>}
                </div>
              ))}
              <label className="grid aspect-square w-full place-content-center justify-items-center gap-1 rounded-xl border-2 border-dashed border-[#b9a496] p-2 text-center text-[15px] font-semibold focus-within:border-daun">
                {unggah ? <LoaderCircle aria-hidden className="animate-spin" /> : <ImagePlus aria-hidden />}{unggah ? "Mengunggah" : "Unggah foto"}
                <input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={unggah} onChange={pilihFoto} className="sr-only" />
              </label>
            </div>
            {pesan && <p role="alert" className="mt-3 font-semibold text-beri">{pesan}</p>}
          </Kartu>
          <Kartu judul="Informasi produk">
            <div className="grid gap-4">
              <Kolom label="Nama produk"><input value={d.nama} onChange={(e) => set({ nama: e.target.value })} className="kolom" /></Kolom>
              <Kolom label="Deskripsi"><textarea rows={2} value={d.deskripsi} onChange={(e) => set({ deskripsi: e.target.value })} className="kolom resize-y" /></Kolom>
              <div className="grid gap-3.5 sm:grid-cols-2">
                <Kolom label="Kategori"><select value={d.kategori} onChange={(e) => set({ kategori: Number(e.target.value) })} className="kolom">{kategori.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}</select></Kolom>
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
                  <button type="button" aria-label={`Hapus varian ${v.nama}`} onClick={() => set({ varian: d.varian.filter((_, j) => j !== i) })} className="tombol-garis min-h-12"><Trash2 aria-hidden size={17} />Hapus</button>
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
                  <button type="button" aria-label={`Hapus atribut ${a.nama}`} onClick={() => set({ atribut: d.atribut.filter((_, j) => j !== i) })} className="tombol-garis min-h-12"><Trash2 aria-hidden size={17} />Hapus</button>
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
              <Kolom label="Layanan kirim"><select value={d.layanan} onChange={(e) => set({ layanan: e.target.value })} className="kolom"><option value="semua">Semua layanan</option><option value="sameday">Hanya hari yang sama</option></select></Kolom>
              <label className="flex min-h-11 items-center gap-2.5 text-[15px] font-semibold sm:col-span-2"><input type="checkbox" checked={d.custom} onChange={(e) => set({ custom: e.target.checked })} className="size-5 accent-daun" />Pesanan custom, pakai template pesan khusus</label>
            </div>
          </Kartu>
          {awal.id && (
            <div className="flex flex-wrap items-center gap-2.5">
              {yakin ? <><span className="font-semibold">Hapus {awal.nama} dan semua variannya?</span><button type="button" className="tombol bg-beri" onClick={async () => { const h = await hapusProduk(awal.id!); if (h.ok) router.push("/admin/produk"); else setPesan(h.pesan); }}>Ya, hapus</button><button type="button" className="tombol-garis" onClick={() => setYakin(false)}>Batal</button></>
                : <button type="button" className="tombol-garis text-beri" onClick={() => setYakin(true)}><Trash2 aria-hidden size={17} />Hapus produk</button>}
            </div>
          )}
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

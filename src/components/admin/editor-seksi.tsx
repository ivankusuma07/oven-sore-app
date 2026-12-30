"use client";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { type Dispatch, type SetStateAction, useState } from "react";
import type { PilihanProduk } from "@/lib/admin-data";
import { BAGIAN_SEKSI, JENIS_SEKSI, type JenisSeksi, type MenuIsi, type SeksiIsi } from "@/lib/jenis-seksi";
import { Dropdown } from "../dropdown";
import { FotoPilih } from "./foto-pilih";
import { Kartu, Kolom, Pil, Saklar } from "./ui";
import { DaftarUrut, kunciBaru } from "./urutkan";

export const namaSeksi = (j: string) => JENIS_SEKSI.find((x) => x[0] === j)?.[1] ?? j;

export function EditorSeksi({ judul, seksi, setSeksi, produk }: { judul: string; seksi: SeksiIsi[]; setSeksi: Dispatch<SetStateAction<SeksiIsi[]>>; produk: PilihanProduk }) {
  const [buka, setBuka] = useState<string | null>(null);
  const [baru, setBaru] = useState<JenisSeksi>("faq");
  const ubah = (k: string, f: (s: SeksiIsi) => Partial<SeksiIsi>) => setSeksi((l) => l.map((y) => (y.k === k ? { ...y, ...f(y) } : y)));
  const tambah = () => {
    const k = kunciBaru();
    setSeksi((l) => [...l, { k, jenis: baru, judul: namaSeksi(baru), isi: "", tampil: true, foto: [], video: "", produk: [], butir: [] }]);
    setBuka(k);
  };
  return (
    <Kartu judul={judul} ket="Seret pegangan di kiri untuk mengatur urutan. Tekan pensil untuk mengubah isinya.">
      <DaftarUrut isi={seksi} ubah={setSeksi} nama={(x) => namaSeksi(x.jenis)}>
        {(x, _, pegangan) => {
          const n = namaSeksi(x.jenis);
          return (
            <>
              <div className="flex items-center gap-1.5 py-1.5">
                {pegangan}
                <span className={`min-w-0 flex-1 font-semibold ${x.tampil ? "" : "text-redup"}`}>{n}</span>
                <button type="button" aria-label={`Ubah isi ${n}`} aria-expanded={buka === x.k} onClick={() => setBuka(buka === x.k ? null : x.k)} className="tombol-ikon aria-expanded:bg-madu"><Pencil aria-hidden size={18} /></button>
                <Saklar on={x.tampil} label={`Tampilkan section ${n}`} ubah={(tampil) => ubah(x.k, () => ({ tampil }))} />
              </div>
              {buka === x.k && <IsiSeksi x={x} ubah={(f) => ubah(x.k, f)} hapus={() => setSeksi((l) => l.filter((y) => y.k !== x.k))} produk={produk} />}
            </>
          );
        }}
      </DaftarUrut>
      <div className="mt-3 flex flex-wrap gap-2.5 border-t border-garis pt-4">
        <Dropdown label="Jenis section baru" sembunyikanLabel nilai={baru} opsi={JENIS_SEKSI} ubah={setBaru} className="flex-[1_1_200px]" />
        <button type="button" onClick={tambah} className="tombol-garis"><Plus aria-hidden />Tambah section</button>
      </div>
    </Kartu>
  );
}

function IsiSeksi({ x, ubah, hapus, produk }: { x: SeksiIsi; ubah: (f: (s: SeksiIsi) => Partial<SeksiIsi>) => void; hapus: () => void; produk: PilihanProduk }) {
  const b = BAGIAN_SEKSI[x.jenis] ?? {};
  const butir = (k: string, i: Partial<SeksiIsi["butir"][number]>) => ubah((s) => ({ butir: s.butir.map((y) => (y.k === k ? { ...y, ...i } : y)) }));
  return (
    <div className="grid gap-4 pt-2 pb-5">
      <Kolom label="Judul"><input value={x.judul} onChange={(e) => { const judul = e.target.value; ubah(() => ({ judul })); }} className="kolom" /></Kolom>
      <Kolom label="Isi"><textarea rows={x.jenis === "tentang" ? 5 : 2} value={x.isi} onChange={(e) => { const isi = e.target.value; ubah(() => ({ isi })); }} className="kolom resize-y" /></Kolom>
      {b.foto && (
        <fieldset><legend className="mb-1.5 text-[14px] font-semibold">Foto</legend>
          <FotoPilih foto={x.foto} banyak={b.foto === "banyak"} alt={x.judul || namaSeksi(x.jenis)} ubah={(f) => ubah((s) => ({ foto: f(s.foto) }))} />
        </fieldset>
      )}
      {b.video && <Kolom label="Link video YouTube"><input inputMode="url" value={x.video} placeholder="https://youtu.be/..." onChange={(e) => { const video = e.target.value; ubah(() => ({ video })); }} className="kolom" /></Kolom>}
      {b.produk === "satu" && <Dropdown label="Produk yang dibuka tombolnya" nilai={x.produk[0] ?? 0} opsi={[[0, "Tidak ada, buka katalog"], ...produk]} ubah={(v) => ubah(() => ({ produk: v ? [v] : [] }))} />}
      {b.produk === "banyak" && (
        <fieldset><legend className="mb-1.5 text-[14px] font-semibold">Produk yang tampil</legend>
          <div className="flex flex-wrap gap-2">
            {produk.map(([id, nama]) => <Pil key={id} on={x.produk.includes(id)} pilih={() => ubah((s) => ({ produk: s.produk.includes(id) ? s.produk.filter((y) => y !== id) : [...s.produk, id] }))}>{nama}</Pil>)}
          </div>
        </fieldset>
      )}
      {b.butir && (
        <fieldset className="rounded-xl border border-garis px-3 pb-3"><legend className="px-1.5 text-[14px] font-semibold">Daftar {b.butir.nama}</legend>
          <DaftarUrut isi={x.butir} ubah={(l) => ubah(() => ({ butir: l }))} nama={(y) => y.judul || `${b.butir!.nama} baru`}>
            {(y, _, pegangan) => (
              <div className="flex items-start gap-1.5 py-3">
                {pegangan}
                <div className="grid min-w-0 flex-1 gap-2.5">
                  <Kolom label={b.butir!.judul}><input value={y.judul} onChange={(e) => butir(y.k, { judul: e.target.value })} className="kolom" /></Kolom>
                  <Kolom label={b.butir!.isi}><textarea rows={2} value={y.isi} onChange={(e) => butir(y.k, { isi: e.target.value })} className="kolom resize-y" /></Kolom>
                </div>
                <button type="button" aria-label={`Hapus ${b.butir!.nama} ${y.judul}`} onClick={() => ubah((s) => ({ butir: s.butir.filter((z) => z.k !== y.k) }))} className="tombol-ikon"><Trash2 aria-hidden size={18} /></button>
              </div>
            )}
          </DaftarUrut>
          <button type="button" onClick={() => { const k = kunciBaru(); ubah((s) => ({ butir: [...s.butir, { k, judul: "", isi: "" }] })); }} className="tombol-garis mt-2"><Plus aria-hidden />Tambah {b.butir.nama}</button>
        </fieldset>
      )}
      {b.ket && <p className="text-[14px] text-redup">{b.ket}</p>}
      <button type="button" onClick={hapus} className="tombol-garis justify-self-start"><Trash2 aria-hidden />Hapus section</button>
    </div>
  );
}

export function EditorMenu({ judul, ket, menu, setMenu }: { judul: string; ket: string; menu: MenuIsi[]; setMenu: Dispatch<SetStateAction<MenuIsi[]>> }) {
  const ubah = (k: string, x: Partial<MenuIsi>) => setMenu((l) => l.map((y) => (y.k === k ? { ...y, ...x } : y)));
  return (
    <Kartu judul={judul} ket={ket}>
      <DaftarUrut isi={menu} ubah={setMenu} nama={(x) => x.label || "menu baru"}>
        {(x, _, pegangan) => (
          <div className="flex flex-wrap items-end gap-2 py-3">
            {pegangan}
            <Kolom label="Nama" className="flex-[1_1_100px]"><input value={x.label} onChange={(e) => ubah(x.k, { label: e.target.value })} className="kolom" /></Kolom>
            <Kolom label="Tujuan" className="flex-[1_1_120px]"><input value={x.tujuan} onChange={(e) => ubah(x.k, { tujuan: e.target.value })} className="kolom" /></Kolom>
            <button type="button" aria-label={`Hapus menu ${x.label}`} onClick={() => setMenu((l) => l.filter((y) => y.k !== x.k))} className="tombol-ikon"><Trash2 aria-hidden size={18} /></button>
            <Saklar on={x.tampil} label={`Tampilkan menu ${x.label}`} ubah={(tampil) => ubah(x.k, { tampil })} />
          </div>
        )}
      </DaftarUrut>
      <button type="button" onClick={() => { const k = kunciBaru(); setMenu((l) => [...l, { k, label: "", tujuan: "/", tampil: true }]); }} className="tombol-garis mt-3"><Plus aria-hidden />Tambah menu</button>
    </Kartu>
  );
}

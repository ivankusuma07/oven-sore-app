"use client";
import { ChevronDown, ChevronUp, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { JENIS_SEKSI, type JenisSeksi } from "@/lib/jenis-seksi";
import { simpanTampilan } from "@/lib/aksi-admin";
import { Kartu, KepalaHalaman, Kolom, Saklar, useSimpan } from "./ui";

type S = { id?: string; jenis: JenisSeksi; judul: string; isi: string; tampil: boolean; foto: string };
type M = { label: string; tujuan: string; tampil: boolean };
const nama = (j: string) => JENIS_SEKSI.find((x) => x[0] === j)?.[1] ?? j;
const LATAR: Record<string, string> = { hero: "bg-karamel", custom: "bg-tinta text-white", lokasi: "bg-adonan", ajakan: "bg-karamel" };
const geser = <T,>(l: T[], a: number, b: number) => { const x = l.slice(); [x[a], x[b]] = [x[b], x[a]]; return x; };

export function FormTampilan({ seksi, menu, toko }: { seksi: S[]; menu: M[]; toko: string }) {
  const [s, setS] = useState(seksi);
  const [m, setM] = useState(menu);
  const [buka, setBuka] = useState<string | null>(null);
  const [baru, setBaru] = useState<JenisSeksi>("faq");
  const { tombol, galat } = useSimpan([s, m], () => simpanTampilan({ seksi: s.map(({ foto: _, ...x }) => x), menuHeader: m }));
  const uS = (i: number, x: Partial<S>) => setS(s.map((y, j) => (j === i ? { ...y, ...x } : y)));
  const uM = (i: number, x: Partial<M>) => setM(m.map((y, j) => (j === i ? { ...y, ...x } : y)));
  const naikTurun = (l: string, i: number, n: number, pindah: (b: number) => void) => (
    <>
      <button type="button" aria-label={`Naikkan ${l}`} disabled={!i} onClick={() => pindah(i - 1)} className="grid size-11 flex-none place-items-center rounded-[10px] disabled:opacity-30"><ChevronUp aria-hidden size={20} /></button>
      <button type="button" aria-label={`Turunkan ${l}`} disabled={i === n - 1} onClick={() => pindah(i + 1)} className="-ml-1.5 grid size-11 flex-none place-items-center rounded-[10px] disabled:opacity-30"><ChevronDown aria-hidden size={20} /></button>
    </>
  );
  return (
    <>
      <KepalaHalaman judul="Tampilan website">{tombol("Terbitkan", "Sudah terbit")}</KepalaHalaman>
      {galat}
      <div className="grid items-start gap-[26px] xl:grid-cols-[1fr_320px]">
        <div className="grid min-w-0 gap-5">
          <Kartu judul="Section beranda" ket="Atur urutan, isi, dan section yang tampil.">
            {s.map((x, i) => {
              const n = nama(x.jenis), k = x.id ?? `s${i}`;
              return (
                <div key={k} className="border-t border-garis py-1.5">
                  <div className="flex items-center gap-1.5">
                    {naikTurun(n, i, s.length, (b) => setS(geser(s, i, b)))}
                    <span className={`min-w-0 flex-1 font-semibold ${x.tampil ? "" : "text-redup"}`}>{n}</span>
                    <button type="button" aria-label={`Ubah isi ${n}`} aria-expanded={buka === k} onClick={() => setBuka(buka === k ? null : k)} className="grid size-11 place-items-center rounded-[10px] aria-expanded:bg-madu"><Pencil aria-hidden size={18} /></button>
                    <Saklar on={x.tampil} label={`Tampilkan section ${n}`} ubah={(tampil) => uS(i, { tampil })} />
                  </div>
                  {buka === k && (
                    <div className="grid gap-3 py-3">
                      <Kolom label="Judul"><input value={x.judul} onChange={(e) => uS(i, { judul: e.target.value })} className="kolom" /></Kolom>
                      <Kolom label="Isi"><textarea rows={2} value={x.isi} onChange={(e) => uS(i, { isi: e.target.value })} className="kolom resize-y" /></Kolom>
                      <button type="button" onClick={() => setS(s.filter((_, j) => j !== i))} className="tombol-garis justify-self-start"><Trash2 aria-hidden size={17} />Hapus section</button>
                    </div>
                  )}
                </div>
              );
            })}
            <div className="mt-3 flex flex-wrap gap-2.5 border-t border-garis pt-4">
              <select aria-label="Jenis section baru" value={baru} onChange={(e) => setBaru(e.target.value as JenisSeksi)} className="kolom w-auto flex-[1_1_200px]">{JENIS_SEKSI.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
              <button type="button" onClick={() => setS([...s, { jenis: baru, judul: nama(baru), isi: "", tampil: true, foto: "" }])} className="tombol-garis min-h-12"><Plus aria-hidden size={18} />Tambah section</button>
            </div>
            <p className="mt-3 text-[14px] text-redup">Foto, langkah, dan daftar pertanyaan di dalam section diubah pemilik lewat Pengaturan lain.</p>
          </Kartu>
          <Kartu judul="Menu navigasi" ket="Menu yang dimatikan hilang dari header.">
            {m.map((x, i) => (
              <div key={i} className="flex flex-wrap items-end gap-2 border-t border-garis py-3">
                {naikTurun(x.label, i, m.length, (b) => setM(geser(m, i, b)))}
                <Kolom label="Nama" className="flex-[1_1_110px]"><input value={x.label} onChange={(e) => uM(i, { label: e.target.value })} className="kolom" /></Kolom>
                <Kolom label="Tujuan" className="flex-[1_1_130px]"><input value={x.tujuan} onChange={(e) => uM(i, { tujuan: e.target.value })} className="kolom" /></Kolom>
                <button type="button" aria-label={`Hapus menu ${x.label}`} onClick={() => setM(m.filter((_, j) => j !== i))} className="grid size-11 place-items-center"><Trash2 aria-hidden size={18} /></button>
                <Saklar on={x.tampil} label={`Tampilkan menu ${x.label}`} ubah={(tampil) => uM(i, { tampil })} />
              </div>
            ))}
            <button type="button" onClick={() => setM([...m, { label: "", tujuan: "/", tampil: true }])} className="tombol-garis mt-3"><Plus aria-hidden size={18} />Tambah menu</button>
          </Kartu>
        </div>
        <aside className="max-w-[340px]">
          <h2 className="mb-2.5 text-[16px]">Pratinjau</h2>
          <div className="overflow-hidden rounded-[28px] border-8 border-tinta bg-latar">
            <div className="bg-karamel p-3.5"><strong className="font-judul text-[20px]">{toko}</strong><div className="mt-1.5 flex flex-wrap gap-x-3 text-[13px] font-semibold">{m.filter((x) => x.tampil).map((x, i) => <span key={i}>{x.label}</span>)}</div></div>
            {s.filter((x) => x.tampil).map((x, i) => (
              <div key={x.id ?? i} className={LATAR[x.jenis] ?? ""}><p className="p-3.5 font-judul text-[19px] leading-tight font-bold">{x.judul}</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {x.foto && <img src={x.foto} alt="" className="h-[104px] w-full object-cover" />}
              </div>
            ))}
          </div>
        </aside>
      </div>
    </>
  );
}

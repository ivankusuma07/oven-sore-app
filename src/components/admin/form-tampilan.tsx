"use client";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { JENIS_SEKSI, type JenisSeksi } from "@/lib/jenis-seksi";
import { simpanTampilan } from "@/lib/aksi-admin";
import { Dropdown } from "../dropdown";
import { Kartu, KepalaHalaman, Kolom, Saklar, useSimpan } from "./ui";
import { DaftarUrut } from "./urutkan";

type S = { k: string; id?: string; jenis: JenisSeksi; judul: string; isi: string; tampil: boolean; foto: string };
type M = { k: string; label: string; tujuan: string; tampil: boolean };
const nama = (j: string) => JENIS_SEKSI.find((x) => x[0] === j)?.[1] ?? j;
const LATAR: Record<string, string> = { hero: "bg-karamel", custom: "bg-tinta text-white", lokasi: "bg-adonan", ajakan: "bg-karamel" };
let urutBaru = 0;
const kunciBaru = () => `baru${++urutBaru}`;

export function FormTampilan({ seksi, menu, toko }: { seksi: S[]; menu: M[]; toko: string }) {
  const [s, setS] = useState(seksi);
  const [m, setM] = useState(menu);
  const [buka, setBuka] = useState<string | null>(null);
  const [baru, setBaru] = useState<JenisSeksi>("faq");
  const { tombol, galat } = useSimpan([s, m], () => simpanTampilan({ seksi: s.map(({ foto: _, k: __, ...x }) => x), menuHeader: m.map(({ k: _, ...x }) => x) }));
  const uS = (i: number, x: Partial<S>) => setS(s.map((y, j) => (j === i ? { ...y, ...x } : y)));
  const uM = (i: number, x: Partial<M>) => setM(m.map((y, j) => (j === i ? { ...y, ...x } : y)));
  return (
    <>
      <KepalaHalaman judul="Tampilan website">{tombol("Terbitkan", "Sudah terbit")}</KepalaHalaman>
      {galat}
      <div className="grid items-start gap-[26px] xl:grid-cols-[1fr_320px]">
        <div className="grid min-w-0 gap-5">
          <Kartu judul="Section beranda" ket="Seret pegangan di kiri untuk mengatur urutan.">
            <DaftarUrut isi={s} ubah={setS} nama={(x) => nama(x.jenis)}>
              {(x, i, pegangan) => {
                const n = nama(x.jenis);
                return (
                  <>
                    <div className="flex items-center gap-1.5 py-1.5">
                      {pegangan}
                      <span className={`min-w-0 flex-1 font-semibold ${x.tampil ? "" : "text-redup"}`}>{n}</span>
                      <button type="button" aria-label={`Ubah isi ${n}`} aria-expanded={buka === x.k} onClick={() => setBuka(buka === x.k ? null : x.k)} className="tombol-ikon aria-expanded:bg-madu"><Pencil aria-hidden size={18} /></button>
                      <Saklar on={x.tampil} label={`Tampilkan section ${n}`} ubah={(tampil) => uS(i, { tampil })} />
                    </div>
                    {buka === x.k && (
                      <div className="grid gap-3 py-3">
                        <Kolom label="Judul"><input value={x.judul} onChange={(e) => uS(i, { judul: e.target.value })} className="kolom" /></Kolom>
                        <Kolom label="Isi"><textarea rows={2} value={x.isi} onChange={(e) => uS(i, { isi: e.target.value })} className="kolom resize-y" /></Kolom>
                        <button type="button" onClick={() => setS(s.filter((y) => y.k !== x.k))} className="tombol-garis justify-self-start"><Trash2 aria-hidden />Hapus section</button>
                      </div>
                    )}
                  </>
                );
              }}
            </DaftarUrut>
            <div className="mt-3 flex flex-wrap gap-2.5 border-t border-garis pt-4">
              <Dropdown label="Jenis section baru" sembunyikanLabel nilai={baru} opsi={JENIS_SEKSI} ubah={setBaru} className="flex-[1_1_200px]" />
              <button type="button" onClick={() => setS([...s, { k: kunciBaru(), jenis: baru, judul: nama(baru), isi: "", tampil: true, foto: "" }])} className="tombol-garis"><Plus aria-hidden size={18} />Tambah section</button>
            </div>
            <p className="mt-3 text-[14px] text-redup">Foto, langkah, dan daftar pertanyaan di dalam section diubah pemilik lewat Pengaturan lain.</p>
          </Kartu>
          <Kartu judul="Menu navigasi" ket="Seret pegangan untuk mengatur urutan. Menu yang dimatikan hilang dari header.">
            <DaftarUrut isi={m} ubah={setM} nama={(x) => x.label || "menu baru"}>
              {(x, i, pegangan) => (
                <div className="flex flex-wrap items-end gap-2 py-3">
                  {pegangan}
                  <Kolom label="Nama" className="flex-[1_1_100px]"><input value={x.label} onChange={(e) => uM(i, { label: e.target.value })} className="kolom" /></Kolom>
                  <Kolom label="Tujuan" className="flex-[1_1_120px]"><input value={x.tujuan} onChange={(e) => uM(i, { tujuan: e.target.value })} className="kolom" /></Kolom>
                  <button type="button" aria-label={`Hapus menu ${x.label}`} onClick={() => setM(m.filter((y) => y.k !== x.k))} className="tombol-ikon"><Trash2 aria-hidden size={18} /></button>
                  <Saklar on={x.tampil} label={`Tampilkan menu ${x.label}`} ubah={(tampil) => uM(i, { tampil })} />
                </div>
              )}
            </DaftarUrut>
            <button type="button" onClick={() => setM([...m, { k: kunciBaru(), label: "", tujuan: "/", tampil: true }])} className="tombol-garis mt-3"><Plus aria-hidden size={18} />Tambah menu</button>
          </Kartu>
        </div>
        <aside className="max-w-[340px]">
          <h2 className="mb-2.5 text-[16px]">Pratinjau</h2>
          <div className="overflow-hidden rounded-[28px] border-8 border-tinta bg-latar">
            <div className="bg-karamel p-3.5"><strong className="font-judul text-[20px]">{toko}</strong><div className="mt-1.5 flex flex-wrap gap-x-3 text-[13px] font-semibold">{m.filter((x) => x.tampil).map((x) => <span key={x.k}>{x.label}</span>)}</div></div>
            {s.filter((x) => x.tampil).map((x) => (
              <div key={x.k} className={LATAR[x.jenis] ?? ""}><p className="p-3.5 font-judul text-[19px] leading-tight font-bold">{x.judul}</p>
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

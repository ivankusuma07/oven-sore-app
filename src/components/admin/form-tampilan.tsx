"use client";
import { useState } from "react";
import type { PilihanProduk } from "@/lib/admin-data";
import { simpanTampilan } from "@/lib/aksi-kelola";
import type { MenuIsi, SeksiIsi } from "@/lib/jenis-seksi";
import { EditorMenu, EditorSeksi } from "./editor-seksi";
import { KepalaHalaman, useSimpan } from "./ui";

const LATAR: Record<string, string> = { hero: "bg-karamel", custom: "bg-tinta text-white", lokasi: "bg-adonan", ajakan: "bg-karamel" };

export function FormTampilan({ seksi, menu, menuBawah, toko, produk }: { seksi: SeksiIsi[]; menu: MenuIsi[]; menuBawah: MenuIsi[]; toko: string; produk: PilihanProduk }) {
  const [s, setS] = useState(seksi);
  const [m, setM] = useState(menu);
  const [b, setB] = useState(menuBawah);
  const { tombol, galat } = useSimpan([s, m, b], () => simpanTampilan({ seksi: s, menuHeader: m, menuFooter: b }));
  return (
    <>
      <KepalaHalaman judul="Tampilan website">{tombol("Terbitkan", "Sudah terbit")}</KepalaHalaman>
      {galat}
      <div className="grid items-start gap-[26px] xl:grid-cols-[1fr_320px]">
        <div className="grid min-w-0 gap-5">
          <EditorSeksi judul="Section beranda" seksi={s} setSeksi={setS} produk={produk} />
          <EditorMenu judul="Menu navigasi" ket="Tampil di bagian atas website. Menu yang dimatikan disembunyikan." menu={m} setMenu={setM} />
          <EditorMenu judul="Menu bawah" ket="Tampil di bagian paling bawah website." menu={b} setMenu={setB} />
        </div>
        <aside className="max-w-[340px]">
          <h2 className="mb-2.5 text-[16px]">Pratinjau</h2>
          <div className="overflow-hidden rounded-[28px] border-8 border-tinta bg-latar">
            <div className="bg-karamel p-3.5"><strong className="font-judul text-[20px]">{toko}</strong><div className="mt-1.5 flex flex-wrap gap-x-3 text-[13px] font-semibold">{m.filter((x) => x.tampil).map((x) => <span key={x.k}>{x.label}</span>)}</div></div>
            {s.filter((x) => x.tampil).map((x) => (
              <div key={x.k} className={LATAR[x.jenis] ?? ""}><p className="p-3.5 font-judul text-[19px] leading-tight font-bold">{x.judul}</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {x.foto[0] && <img src={x.foto[0].url} alt="" className="h-[104px] w-full object-cover" />}
              </div>
            ))}
          </div>
        </aside>
      </div>
    </>
  );
}

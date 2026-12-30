"use client";
import { Search, SearchX } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import type { ProdukToko } from "@/lib/katalog";
import { KartuProduk } from "./kartu-produk";

const SIAP = [["", "Semua"], ["siap", "Siap kirim"], ["pesan", "Pre-order"]] as const;
const termurah = (p: ProdukToko) => Math.min(...p.varian.map((v) => v.harga), Infinity);

export function KatalogKlien({ produk, kategori }: { produk: ProdukToko[]; kategori: { nama: string; slug: string }[] }) {
  const q = useSearchParams();
  const router = useRouter();
  const [f, setF] = useState({ cari: q.get("cari") ?? "", kategori: q.get("kategori") ?? "", siap: q.get("siap") ?? "", urut: q.get("urut") ?? "" });
  const ubah = (x: Partial<typeof f>) => {
    const baru = { ...f, ...x };
    setF(baru);
    const s = new URLSearchParams(Object.entries(baru).filter(([, v]) => v)).toString();
    window.history.replaceState(null, "", s ? `?${s}` : location.pathname);
  };
  const kata = f.cari.trim().toLowerCase();
  const hasil = produk
    .filter((p) => !kata || `${p.nama} ${p.kategori.nama} ${p.varian.map((v) => v.nama).join(" ")}`.toLowerCase().includes(kata))
    .filter((p) => !f.kategori || p.kategori.slug === f.kategori)
    .filter((p) => !f.siap || (!p.habis && (f.siap === "siap") === (p.siap === 0)))
    .sort((a, b) => f.urut === "murah" ? termurah(a) - termurah(b) : f.urut === "mahal" ? termurah(b) - termurah(a) : f.urut === "baru" ? b.dibuat.localeCompare(a.dibuat) || b.id - a.id : 0);

  return (
    <>
      <div className="grid gap-3 md:grid-cols-[1fr_220px]">
        <label className="relative block">
          <span className="sr-only">Cari kue</span>
          <Search aria-hidden size={20} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-redup" />
          <input type="search" value={f.cari} onChange={(e) => ubah({ cari: e.target.value })} placeholder="Cari kue, misalnya nastar" className="kolom pl-11" />
        </label>
        <label><span className="sr-only">Urutkan</span>
          <select value={f.urut} onChange={(e) => ubah({ urut: e.target.value })} className="kolom">
            <option value="">Urutan toko</option><option value="baru">Terbaru</option><option value="murah">Harga terendah</option><option value="mahal">Harga tertinggi</option>
          </select>
        </label>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-2">
        {kategori.length > 0 && <Pilihan nama="Kategori" id="kat" isi={[["", "Semua kue"], ...kategori.map((k) => [k.slug, k.nama] as const)]} nilai={f.kategori} pilih={(v) => ubah({ kategori: v })} />}
        <Pilihan nama="Ketersediaan" id="siap" isi={SIAP} nilai={f.siap} pilih={(v) => ubah({ siap: v })} />
      </div>
      <p role="status" className="mt-6 text-[15px] text-redup">{hasil.length} produk</p>
      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {hasil.map((p, i) => (
            <motion.li key={p.id} layout initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.85 }} transition={{ type: "spring", stiffness: 260, damping: 26 }}>
              <KartuProduk p={p} utama={i < 4} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {!hasil.length && (
        <div className="py-14 text-center">
          <SearchX aria-hidden size={44} className="mx-auto text-redup" />
          <p className="mt-4 text-[18px] font-semibold">Tidak ada kue yang cocok.</p>
          <button type="button" className="tombol-garis mt-4" onClick={() => { setF({ cari: "", kategori: "", siap: "", urut: "" }); router.replace(location.pathname, { scroll: false }); }}>Hapus pencarian dan filter</button>
        </div>
      )}
    </>
  );
}

function Pilihan({ nama, id, isi, nilai, pilih }: { nama: string; id: string; isi: readonly (readonly [string, string])[]; nilai: string; pilih: (v: string) => void }) {
  return (
    <div role="group" aria-label={nama} className="-ml-1 flex flex-wrap gap-1">
      {isi.map(([v, l]) => (
        <button key={v} type="button" aria-pressed={nilai === v} onClick={() => pilih(v)} className="relative min-h-11 rounded-[10px] px-3.5 text-[15px] font-semibold">
          {nilai === v && <motion.span layoutId={`pilih-${id}`} className="absolute inset-0 rounded-[10px] bg-madu" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
          <span className="relative">{l}</span>
        </button>
      ))}
    </div>
  );
}

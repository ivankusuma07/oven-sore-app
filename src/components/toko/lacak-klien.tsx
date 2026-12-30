"use client";
import { LoaderCircle, PackageCheck, PackageSearch, Truck } from "lucide-react";
import { motion } from "motion/react";
import { useState, useTransition } from "react";
import { type HasilLacak, lacakPaket } from "@/lib/aksi-toko";
import { waktuMasuk } from "@/lib/tanggal";

const IKON = [PackageSearch, Truck, PackageCheck];
export function LacakKlien() {
  const [resi, setResi] = useState("");
  const [h, setH] = useState<HasilLacak | null>(null);
  const [tunggu, mulai] = useTransition();
  return (
    <>
      <form className="mt-7 flex flex-col gap-2.5 sm:flex-row" onSubmit={(e) => { e.preventDefault(); mulai(async () => { try { setH(await lacakPaket(resi)); } catch { setH({ galat: "Belum bisa mengecek. Periksa koneksi internetmu, lalu coba lagi." }); } }); }}>
        <label className="flex-1"><span className="sr-only">Nomor resi</span><input value={resi} onChange={(e) => setResi(e.target.value)} placeholder="Nomor resi" autoComplete="off" autoCapitalize="characters" className="kolom" /></label>
        <button disabled={tunggu} className="tombol bg-beri">{tunggu ? <LoaderCircle aria-hidden className="animate-spin" /> : <PackageSearch aria-hidden size={20} />}Cek paket</button>
      </form>
      <div role="status">
        {h && "galat" in h && <p className="mt-5 font-semibold text-beri">{h.galat}</p>}
        {h && "langkah" in h && (
          <div className="mt-8 rounded-[18px] bg-adonan p-6" key={h.resi}>
            <p className="font-judul text-[22px] font-bold">{h.kurir}</p><p className="text-redup">Resi {h.resi}</p>
            <ol className="mt-6">
              {h.langkah.map((l, i) => {
                const Ikon = IKON[i];
                return (
                  <li key={l.nama} className="relative flex gap-4 pb-7 last:pb-0">
                    {i < 2 && <motion.span aria-hidden className="absolute top-12 left-[23px] h-[calc(100%-3rem)] w-[2.5px] origin-top bg-tinta" initial={{ scaleY: 0 }} animate={{ scaleY: h.langkah[i + 1].selesai ? 1 : 0 }} transition={{ delay: 0.25 + i * 0.35, duration: 0.35 }} />}
                    <motion.span initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 14, delay: i * 0.35 }} className={`grid size-12 flex-none place-items-center rounded-full ${l.selesai ? "bg-tinta text-white" : "border-2 border-tepi text-redup"}`}><Ikon aria-hidden size={22} /></motion.span>
                    <span className={`pt-2.5 ${l.selesai ? "font-bold" : "text-redup"}`}>{l.nama}{!l.selesai && <span className="sr-only"> (belum)</span>}{l.waktu && <span className="block text-[15px] font-normal text-redup">{waktuMasuk(l.waktu)}</span>}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>
    </>
  );
}

"use client";
import { Minus, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

export function Jumlah({ n, min, maks, ubah, nama }: { n: number; min: number; maks: number; ubah: (n: number) => void; nama: string }) {
  return (
    <div role="group" aria-label={`Jumlah ${nama}`} className="inline-flex items-center rounded-xl border-[1.5px] border-tepi bg-white">
      <button type="button" aria-label="Kurangi" disabled={n <= min} onClick={() => ubah(n - 1)} className="grid size-11 place-items-center disabled:opacity-35"><Minus aria-hidden size={19} strokeWidth={2.6} /></button>
      <span aria-live="polite" className="relative grid h-11 min-w-9 place-items-center overflow-hidden font-bold tabular-nums">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={n} initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -16, opacity: 0 }} transition={{ duration: 0.16 }}>{n}</motion.span>
        </AnimatePresence>
      </span>
      <button type="button" aria-label="Tambah" disabled={n >= maks} onClick={() => ubah(n + 1)} className="grid size-11 place-items-center disabled:opacity-35"><Plus aria-hidden size={19} strokeWidth={2.6} /></button>
    </div>
  );
}

"use client";
import { ChevronDown, ChevronUp, GripVertical } from "lucide-react";
import { MotionConfig, Reorder, useDragControls } from "motion/react";
import { type ReactNode, useRef, useState } from "react";

type Baris = { k: string };

let urut = 0;
/** Kunci sementara untuk baris yang belum tersimpan. */
export const kunciBaru = () => `baru${++urut}`;

/** Daftar yang diurutkan dengan menyeret pegangan. Ketukan membuka tombol naik/turun, dan panah papan ketik juga berfungsi. */
export function DaftarUrut<T extends Baris>({ isi, ubah, nama, children }: { isi: T[]; ubah: (l: T[]) => void; nama: (x: T) => string; children: (x: T, i: number, pegangan: ReactNode) => ReactNode }) {
  const [kabar, setKabar] = useState("");
  const pindah = (i: number, ke: number) => {
    if (ke < 0 || ke >= isi.length) return;
    const l = isi.slice();
    l.splice(ke, 0, ...l.splice(i, 1));
    ubah(l);
    setKabar(`${nama(isi[i])} sekarang di posisi ${ke + 1} dari ${isi.length}.`);
  };
  return (
    <MotionConfig reducedMotion="user">
      <Reorder.Group axis="y" values={isi.map((x) => x.k)} onReorder={(u: string[]) => ubah(u.map((k) => isi.find((x) => x.k === k)!))}>
        {isi.map((x, i) => <Item key={x.k} k={x.k} nama={nama(x)} i={i} n={isi.length} pindah={(ke) => pindah(i, ke)}>{(p) => children(x, i, p)}</Item>)}
      </Reorder.Group>
      <p role="status" className="sr-only">{kabar}</p>
    </MotionConfig>
  );
}

function Item({ k, nama, i, n, pindah, children }: { k: string; nama: string; i: number; n: number; pindah: (ke: number) => void; children: (pegangan: ReactNode) => ReactNode }) {
  const kendali = useDragControls();
  const diseret = useRef(false);
  const [angkat, setAngkat] = useState(false);
  const [tombol, setTombol] = useState(false);
  const pegangan = (
    <button type="button" aria-label={`Pindahkan ${nama}, posisi ${i + 1} dari ${n}`} aria-expanded={tombol} title="Seret untuk memindahkan"
      onPointerDown={(e) => { diseret.current = false; kendali.start(e); }}
      onClick={() => { if (!diseret.current) setTombol(!tombol); diseret.current = false; }}
      onKeyDown={(e) => { if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); pindah(i + (e.key === "ArrowUp" ? -1 : 1)); } }}
      className="tombol-ikon cursor-grab touch-none text-redup active:cursor-grabbing"><GripVertical aria-hidden size={20} /></button>
  );
  return (
    <Reorder.Item value={k} dragListener={false} dragControls={kendali} onDragStart={() => { diseret.current = true; setAngkat(true); }} onDragEnd={() => setAngkat(false)}
      className={`relative border-t border-garis bg-white ${angkat ? "rounded-xl shadow-[0_10px_26px_rgb(43_24_16/0.18)] select-none" : ""}`}>
      {children(pegangan)}
      {tombol && (
        <div className="flex flex-wrap gap-2.5 pb-3">
          <button type="button" disabled={!i} aria-label={`Naikkan ${nama}`} onClick={() => pindah(i - 1)} className="tombol-garis"><ChevronUp aria-hidden />Naikkan</button>
          <button type="button" disabled={i === n - 1} aria-label={`Turunkan ${nama}`} onClick={() => pindah(i + 1)} className="tombol-garis"><ChevronDown aria-hidden />Turunkan</button>
        </div>
      )}
    </Reorder.Item>
  );
}

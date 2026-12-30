"use client";
import { ArrowRight, Pause, Play } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Foto } from "@/lib/katalog";
import { Gambar } from "./gambar";
import { BundarRenda, TepiRenda } from "./renda";

export function Hero({ judul, isi, foto }: { judul: string; isi: string; foto: Foto[] }) {
  const [i, setI] = useState(0);
  const [jalan, setJalan] = useState(true);
  const diam = useReducedMotion();
  useEffect(() => {
    if (!jalan || diam || foto.length < 2) return;
    const t = setInterval(() => { if (!document.hidden) setI((x) => (x + 1) % foto.length); }, 4500);
    return () => clearInterval(t);
  }, [jalan, diam, foto.length]);

  return (
    <section aria-label="Pembuka">
      <div className="overflow-hidden bg-karamel">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 pt-8 pb-10 sm:px-6 md:grid-cols-[1.05fr_1fr] md:gap-10 md:pt-10 md:pb-14">
          <div>
            <h1 className="text-[clamp(2.7rem,7.4vw,5rem)] leading-[.98] font-extrabold tracking-[-0.025em]">
              {judul.split(" ").map((k, n) => (
                <span key={n} className="inline-block overflow-hidden pb-[.12em] align-bottom -mb-[.12em]">
                  <motion.span className="inline-block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ type: "spring", stiffness: 170, damping: 21, delay: 0.05 + n * 0.06 }}>{k}&nbsp;</motion.span>
                </span>
              ))}
            </h1>
            <motion.div initial={{ y: 18 }} animate={{ y: 0 }} transition={{ type: "spring", stiffness: 140, damping: 18, delay: 0.25 }}>
              <p className="mt-5 max-w-[34ch] text-[19px]">{isi}</p>
              <Link href="/katalog" className="tombol group mt-7 min-h-[54px] bg-beri px-7 text-[17px]">
                Lihat semua kue <ArrowRight aria-hidden size={20} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </motion.div>
          </div>
          {foto.length > 0 && (
            <motion.div className="relative mx-auto w-full max-w-[500px]" initial={{ scale: 0.82, rotate: -10 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 90, damping: 14 }}>
              <svg aria-hidden viewBox="0 0 90 50" className="uap absolute -top-3 left-1/2 z-10 w-24 -translate-x-1/2" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round">
                {[18, 45, 72].map((x) => <path key={x} d={`M${x} 46c-9-9 9-15 0-24s7-12 2-18`} />)}
              </svg>
              <div className="relative aspect-square">
                <BundarRenda className="putar absolute inset-0 bg-latar" />
                <div className="absolute inset-[9%] overflow-hidden rounded-full bg-adonan">
                  <AnimatePresence initial={false}>
                    <motion.div key={i} className="absolute inset-0" initial={{ opacity: 0, scale: 1.14 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9, ease: "easeOut" }}>
                      <Gambar foto={foto[i]} utama sizes="(min-width: 768px) 500px, 92vw" className="h-full w-full object-cover" />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
              {foto.length > 1 && !diam && (
                <button type="button" onClick={() => setJalan(!jalan)} aria-label={jalan ? "Hentikan pergantian foto" : "Jalankan pergantian foto"} className="absolute bottom-1 left-1 grid size-11 place-items-center rounded-full bg-tinta text-white">
                  {jalan ? <Pause aria-hidden size={18} /> : <Play aria-hidden size={18} />}
                </button>
              )}
            </motion.div>
          )}
        </div>
      </div>
      <TepiRenda warna="var(--color-karamel)" />
    </section>
  );
}

"use client";
import { Menu, MessageCircle, ShoppingBasket, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useKeranjang } from "@/lib/keranjang";

type M = { label: string; tujuan: string };

export function Kepala({ nama, logo, menu }: { nama: string; logo?: string; menu: M[] }) {
  const [buka, setBuka] = useState(false);
  const jalur = usePathname();
  const tombol = useRef<HTMLButtonElement>(null);
  useEffect(() => setBuka(false), [jalur]);
  useEffect(() => {
    if (!buka) return;
    const f = (e: KeyboardEvent) => { if (e.key === "Escape") { setBuka(false); tombol.current?.focus(); } };
    addEventListener("keydown", f);
    return () => removeEventListener("keydown", f);
  }, [buka]);
  return (
    <header className="sticky top-0 z-40 bg-karamel">
      <div className="mx-auto flex h-[68px] max-w-6xl items-center gap-2 px-4 sm:px-6">
        <Link href="/" className="mr-auto flex min-h-11 items-center gap-2 font-judul text-[25px] font-bold tracking-tight">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {logo ? <img src={logo} alt={nama} className="h-10 w-auto" /> : nama}
        </Link>
        <nav aria-label="Menu utama" className="hidden md:block">
          <ul className="flex">
            {menu.map((m) => (
              <li key={m.tujuan + m.label}>
                <Link href={m.tujuan} aria-current={jalur === m.tujuan ? "page" : undefined} className="group relative flex min-h-11 items-center px-3.5 font-semibold">
                  {m.label}
                  <span className="absolute inset-x-3.5 bottom-1.5 h-[2.5px] origin-left scale-x-0 rounded-full bg-tinta transition-transform duration-200 group-hover:scale-x-100 group-aria-[current=page]:scale-x-100" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <TombolKeranjang />
        <button ref={tombol} type="button" aria-expanded={buka} aria-controls="menu-hp" aria-label={buka ? "Tutup menu" : "Buka menu"} onClick={() => setBuka(!buka)} className="grid size-11 place-items-center rounded-xl md:hidden">
          {buka ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </div>
      <AnimatePresence>
        {buka && (
          <motion.nav id="menu-hp" aria-label="Menu utama" initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} transition={{ duration: 0.22, ease: "easeOut" }} className="absolute inset-x-0 top-full overflow-hidden bg-karamel shadow-[0_12px_20px_-12px_rgb(43_24_16/.45)] md:hidden">
            <ul className="px-4 pt-1 pb-5">
              {menu.map((m, i) => (
                <motion.li key={m.tujuan + m.label} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.04 }}>
                  <Link href={m.tujuan} onClick={() => setBuka(false)} className="flex min-h-12 items-center border-t border-tinta/20 font-judul text-[21px] font-bold">{m.label}</Link>
                </motion.li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function TombolKeranjang() {
  const n = useKeranjang().reduce((t, i) => t + i.jumlah, 0);
  return (
    <Link href="/keranjang" id="ikon-keranjang" aria-label={n ? `Keranjang, ${n} barang` : "Keranjang"} className="relative grid size-11 place-items-center rounded-xl">
      <motion.span key={n} initial={n ? { rotate: -14, scale: 1.18 } : false} animate={{ rotate: 0, scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 11 }}>
        <ShoppingBasket aria-hidden size={26} />
      </motion.span>
      <AnimatePresence>
        {n > 0 && (
          <motion.span aria-hidden initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute -top-0.5 -right-0.5 grid h-[22px] min-w-[22px] place-items-center rounded-full bg-beri px-1 text-[13px] font-bold text-white">{n > 99 ? "99+" : n}</motion.span>
        )}
      </AnimatePresence>
    </Link>
  );
}

export function WaMengambang({ link }: { link: string }) {
  const jalur = usePathname();
  if (jalur === "/keranjang" || jalur.startsWith("/produk/")) return null;
  return (
    <motion.a href={link} target="_blank" rel="noopener" aria-label="Tanya lewat WhatsApp" initial={{ scale: 0 }} animate={{ scale: 1 }} whileHover={{ scale: 1.08, rotate: -6 }} whileTap={{ scale: 0.92 }} transition={{ type: "spring", stiffness: 300, damping: 16 }}
      className="fixed right-4 bottom-4 z-30 grid size-14 place-items-center rounded-full bg-daun text-white shadow-[0_6px_18px_rgb(43_24_16/.3)] sm:right-6 sm:bottom-6">
      <MessageCircle aria-hidden size={27} />
    </motion.a>
  );
}

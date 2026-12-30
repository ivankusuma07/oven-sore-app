"use client";
import { animate, motion, MotionConfig, useInView, useReducedMotion, type Variants } from "motion/react";
import { type ReactNode, useEffect, useRef } from "react";
import { rupiah } from "@/lib/pesan";

export const MotionProvider = ({ children }: { children: ReactNode }) => <MotionConfig reducedMotion="user">{children}</MotionConfig>;

const wadah: Variants = { tutup: {}, buka: { transition: { staggerChildren: 0.08 } } };
// Seperti adonan mengembang: naik sedikit lebih dari ukurannya, lalu tenang.
const isi: Variants = {
  tutup: { opacity: 0, y: 28, scale: 0.96 },
  buka: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 190, damping: 20 } },
};

export function Deret({ children, className, as = "div" }: { children: ReactNode; className?: string; as?: "div" | "ul" | "ol" }) {
  const T = motion[as];
  return <T className={className} variants={wadah} initial="tutup" whileInView="buka" viewport={{ once: true, margin: "0px 0px -60px" }}>{children}</T>;
}
export function Butir({ children, className, as = "div" }: { children: ReactNode; className?: string; as?: "div" | "li" }) {
  const T = motion[as];
  return <T data-muncul className={className} variants={isi}>{children}</T>;
}
export function Muncul({ children, className }: { children: ReactNode; className?: string }) {
  return <Deret className={className}><Butir>{children}</Butir></Deret>;
}

/** Harga yang berputar ke angka baru. Pembaca layar hanya mendengar hasil akhirnya. */
export function AngkaRupiah({ nilai, className }: { nilai: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const lama = useRef(nilai);
  const diam = useReducedMotion();
  useEffect(() => {
    const dari = lama.current;
    lama.current = nilai;
    if (!ref.current) return;
    if (diam || dari === nilai) { ref.current.textContent = rupiah(nilai); return; }
    const a = animate(dari, nilai, { duration: 0.45, ease: "easeOut", onUpdate: (v) => { if (ref.current) ref.current.textContent = rupiah(Math.round(v)); } });
    return () => a.stop();
  }, [nilai, diam]);
  return (
    <span className={className} style={{ fontVariantNumeric: "tabular-nums" }}>
      <span aria-hidden ref={ref} suppressHydrationWarning>{rupiah(lama.current)}</span>
      <span className="sr-only" aria-live="polite">{rupiah(nilai)}</span>
    </span>
  );
}

export function GarisLangkah() {
  const ref = useRef<HTMLDivElement>(null);
  const lihat = useInView(ref, { once: true, margin: "0px 0px -120px" });
  return (
    <div ref={ref} aria-hidden className="absolute top-7 right-[12.5%] left-[12.5%] hidden lg:block">
      <motion.div className="h-0 origin-left border-t-[3px] border-dotted border-karamel" initial={{ scaleX: 0 }} animate={{ scaleX: lihat ? 1 : 0 }} transition={{ duration: 1.1, ease: "easeInOut" }} />
    </div>
  );
}

/** Foto kue melayang ke ikon keranjang. */
export function terbangKeKeranjang(asal: Element | null) {
  const tujuan = document.getElementById("ikon-keranjang");
  if (!asal || !tujuan || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const a = asal.getBoundingClientRect(), b = tujuan.getBoundingClientRect();
  const besar = Math.min(a.width, 180);
  const el = asal.cloneNode() as HTMLElement;
  el.removeAttribute("id");
  el.className = "";
  el.setAttribute("aria-hidden", "true");
  Object.assign(el.style, { position: "fixed", zIndex: "60", pointerEvents: "none", objectFit: "cover", borderRadius: "50%", width: `${besar}px`, height: `${besar}px`, left: `${a.left + a.width / 2 - besar / 2}px`, top: `${Math.max(80, a.top + a.height / 2 - besar / 2)}px` });
  document.body.append(el);
  const c = el.getBoundingClientRect();
  const x = b.left + b.width / 2 - (c.left + besar / 2), y = b.top + b.height / 2 - (c.top + besar / 2);
  animate(el, { x: [0, x * 0.4, x], y: [0, Math.min(y, 0) - 40, y], scale: [1, 0.7, 0.12], rotate: [0, -12, 20], opacity: [1, 1, 0.5] }, { duration: 0.75, ease: "easeInOut" }).then(() => el.remove());
}

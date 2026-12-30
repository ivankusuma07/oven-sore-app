"use client";
import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

type Opsi<T> = readonly [nilai: T, teks: string];

/** Dropdown buatan sendiri dengan perilaku papan ketik yang sama seperti dropdown bawaan browser. */
export function Dropdown<T extends string | number>({ label, sembunyikanLabel, nilai, opsi, ubah, className = "" }: {
  label: string; sembunyikanLabel?: boolean; nilai: T; opsi: readonly Opsi<T>[]; ubah: (v: T) => void; className?: string;
}) {
  const id = useId();
  const kotak = useRef<HTMLDivElement>(null);
  const daftar = useRef<HTMLUListElement>(null);
  const ketik = useRef({ teks: "", waktu: 0 });
  const [buka, setBuka] = useState(false);
  const [keAtas, setKeAtas] = useState(false);
  const kini = opsi.findIndex(([v]) => v === nilai);
  const [aktif, setAktif] = useState(0);

  const tampilkan = (i = Math.max(kini, 0)) => {
    const r = kotak.current!.getBoundingClientRect();
    const perlu = Math.min(opsi.length * 46 + 14, 300);
    setKeAtas(innerHeight - r.bottom < perlu && r.top > innerHeight - r.bottom);
    setAktif(i);
    setBuka(true);
  };
  const pilih = (i: number) => { setBuka(false); if (opsi[i] && opsi[i][0] !== nilai) ubah(opsi[i][0]); };

  useEffect(() => {
    if (!buka) return;
    const luar = (e: PointerEvent) => { if (!kotak.current?.contains(e.target as Node)) setBuka(false); };
    addEventListener("pointerdown", luar);
    return () => removeEventListener("pointerdown", luar);
  }, [buka]);
  useEffect(() => { if (buka) daftar.current?.children[aktif]?.scrollIntoView({ block: "nearest" }); }, [buka, aktif]);

  const tekan = (e: KeyboardEvent) => {
    const akhir = opsi.length - 1;
    if (e.key === "Tab") { if (buka) pilih(aktif); return; }
    if (e.key === "Escape") { if (buka) { e.preventDefault(); setBuka(false); } return; }
    if (e.key.length === 1 && e.key !== " " && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const k = ketik.current, t = Date.now();
      k.teks = (t - k.waktu < 700 ? k.teks : "") + e.key.toLowerCase(); k.waktu = t;
      const i = opsi.findIndex(([, l]) => l.toLowerCase().startsWith(k.teks));
      if (i >= 0) { if (buka) setAktif(i); else tampilkan(i); }
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End", "Enter", " "].includes(e.key)) return;
    e.preventDefault();
    if (!buka) return tampilkan(e.key === "Home" ? 0 : e.key === "End" ? akhir : undefined);
    if (e.key === "Enter" || e.key === " ") return pilih(aktif);
    setAktif(e.key === "Home" ? 0 : e.key === "End" ? akhir : e.key === "ArrowDown" ? Math.min(aktif + 1, akhir) : Math.max(aktif - 1, 0));
  };

  return (
    <div className={`flex min-w-0 flex-col gap-1.5 text-[14px] font-semibold ${className}`}>
      <span id={`${id}l`} className={sembunyikanLabel ? "sr-only" : ""}>{label}</span>
      <div ref={kotak} className="relative">
        <button type="button" role="combobox" aria-haspopup="listbox" aria-expanded={buka} aria-controls={`${id}d`} aria-labelledby={`${id}l ${id}n`} aria-activedescendant={buka ? `${id}o${aktif}` : undefined}
          onClick={() => (buka ? setBuka(false) : tampilkan())} onKeyDown={tekan} className="kolom flex items-center gap-2 text-left aria-expanded:border-tinta">
          <span id={`${id}n`} className="min-w-0 flex-1 truncate">{opsi[kini]?.[1] ?? "Pilih"}</span>
          <ChevronDown aria-hidden size={18} className={`flex-none text-redup transition-transform motion-reduce:transition-none ${buka ? "rotate-180" : ""}`} />
        </button>
        <ul ref={daftar} id={`${id}d`} role="listbox" aria-labelledby={`${id}l`} hidden={!buka}
          className={`absolute inset-x-0 z-30 max-h-[300px] overflow-y-auto rounded-xl border-[1.5px] border-tepi bg-white p-1.5 shadow-[0_12px_30px_rgb(43_24_16/0.16)] ${keAtas ? "bottom-full mb-1.5" : "top-full mt-1.5"}`}>
          {opsi.map(([v, l], i) => (
            <li key={v} id={`${id}o${i}`} role="option" aria-selected={i === kini} onClick={() => pilih(i)} onPointerMove={() => i !== aktif && setAktif(i)}
              className={`flex min-h-[46px] cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-[15px] leading-tight ${i === aktif ? "bg-adonan" : ""} ${i === kini ? "font-bold" : "font-medium"}`}>
              <span className="min-w-0 flex-1">{l}</span>{i === kini && <Check aria-hidden size={17} className="flex-none text-daun" />}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

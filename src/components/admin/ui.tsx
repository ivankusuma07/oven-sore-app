"use client";
import { Check, LoaderCircle, Lock, Save, Trash2 } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState, useTransition } from "react";
import type { Hasil } from "@/lib/coba";

export function Saklar({ on, ubah, label, mati }: { on: boolean; ubah: (b: boolean) => void; label: string; mati?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={mati} onClick={() => ubah(!on)} className="flex h-11 w-[52px] flex-none items-center justify-center disabled:opacity-50">
      <span className={`flex h-7 w-12 rounded-full p-[3px] transition-colors ${on ? "bg-daun" : "bg-[#8d7668]"}`}><span className={`size-[22px] rounded-full bg-white transition-transform ${on ? "translate-x-5" : ""}`} /></span>
    </button>
  );
}

export const Kolom = ({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) => (
  <label className={`flex min-w-0 flex-col gap-1.5 text-[14px] font-semibold ${className}`}>{label}{children}</label>
);

export const Kartu = ({ judul, ket, kanan, children }: { judul?: string; ket?: string; kanan?: ReactNode; children?: ReactNode }) => (
  <section className="kartu p-5">
    {judul && <div className={`flex items-center gap-3 ${children ? "mb-3.5" : ""}`}><div className="min-w-0 flex-1"><h2 className="text-[21px]">{judul}</h2>{ket && <p className="mt-1 text-[15px] text-redup">{ket}</p>}</div>{kanan}</div>}
    {children}
  </section>
);

export function Pil({ on, pilih, children }: { on: boolean; pilih: () => void; children: ReactNode }) {
  return <button type="button" aria-pressed={on} onClick={pilih} className={`min-h-11 rounded-full border-[1.5px] px-4 text-[15px] font-semibold ${on ? "border-tinta bg-tinta text-white" : "border-tepi bg-white"}`}>{children}</button>;
}

export const KepalaHalaman = ({ judul, children }: { judul: string; children?: ReactNode }) => (
  <div className="mb-[22px] flex flex-wrap items-center justify-between gap-3"><h1 className="text-[32px]">{judul}</h1><div className="aksi-halaman flex flex-wrap items-center gap-2.5">{children}</div></div>
);

// Formulir dibuat ulang setelah data baru datang, jadi tanda "Tersimpan" dititipkan di sini.
let terakhir = { jalur: "", waktu: 0 };

/** Menyimpan lewat server, menunjukkan hasilnya, dan mengingatkan jika halaman ditutup sebelum disimpan. */
export function useSimpan<T>(nilai: T, kirim: () => Promise<Hasil>, sesudah?: (h: Extract<Hasil, { ok: true }>) => string) {
  const router = useRouter();
  const jalur = usePathname();
  const [tunggu, mulai] = useTransition();
  const [hasil, setHasil] = useState<Hasil | null>(() => (terakhir.jalur === jalur && Date.now() - terakhir.waktu < 5000 ? { ok: true } : null));
  const kini = JSON.stringify(nilai);
  const tersimpan = useRef(kini);
  const berubah = kini !== tersimpan.current;
  useEffect(() => { if (kini !== tersimpan.current) setHasil(null); }, [kini]);
  useEffect(() => {
    if (!berubah) return;
    const f = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", f);
    return () => removeEventListener("beforeunload", f);
  }, [berubah]);
  const simpan = () => mulai(async () => {
    const h = await kirim().catch((): Hasil => ({ ok: false, pesan: "Server tidak terjangkau. Periksa koneksi, lalu simpan lagi." }));
    setHasil(h);
    if (h.ok) { tersimpan.current = kini; const tuju = sesudah?.(h); terakhir = { jalur: tuju ?? jalur, waktu: Date.now() };
      // Tombol tetap menunggu sampai data baru tampil, supaya baris baru tidak tersimpan dua kali.
      mulai(() => { if (tuju) router.push(tuju); else router.refresh(); }); }
  });
  const sudah = hasil?.ok && !berubah;
  return {
    berubah,
    galat: hasil && !hasil.ok ? <p role="alert" className="mb-4 rounded-xl bg-[#f6dfe2] px-4 py-3 font-semibold text-beri">{hasil.pesan}</p> : null,
    tombol: (teks = "Simpan", selesai = "Tersimpan") => (
      <>
      <button type="button" onClick={simpan} disabled={tunggu} className="tombol">
        {tunggu ? <LoaderCircle aria-hidden size={19} className="animate-spin" /> : sudah ? <Check aria-hidden size={19} /> : <Save aria-hidden size={19} />}{sudah ? selesai : teks}
      </button>
      <span role="status" className="sr-only">{sudah ? "Perubahan disimpan." : ""}</span>
      </>
    ),
  };
}

export const Terkunci = ({ children }: { children: ReactNode }) => (
  <p className="mb-4 flex items-center gap-2.5 rounded-xl bg-adonan px-4 py-3"><Lock aria-hidden size={18} className="flex-none" />{children}</p>
);

/** Tombol hapus yang bertanya dulu di tempat yang sama. */
export function TombolHapus({ teks, tanya, hapus, ke }: { teks: string; tanya: string; hapus: () => Promise<Hasil>; ke: string }) {
  const router = useRouter();
  const [yakin, setYakin] = useState(false);
  const [pesan, setPesan] = useState("");
  const [tunggu, mulai] = useTransition();
  if (!yakin) return <button type="button" className="tombol-garis justify-self-start text-beri" onClick={() => setYakin(true)}><Trash2 aria-hidden />{teks}</button>;
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <span className="font-semibold">{tanya}</span>
      <button type="button" disabled={tunggu} className="tombol bg-beri" onClick={() => mulai(async () => { const h = await hapus().catch((): Hasil => ({ ok: false, pesan: "Server tidak terjangkau. Coba lagi." })); if (h.ok) router.push(ke); else setPesan(h.pesan); })}>Ya, hapus</button>
      <button type="button" disabled={tunggu} className="tombol-garis" onClick={() => { setYakin(false); setPesan(""); }}>Batal</button>
      {pesan && <p role="alert" className="w-full font-semibold text-beri">{pesan}</p>}
    </div>
  );
}

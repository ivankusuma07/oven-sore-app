"use client";
import { ArrowRight, CalendarDays, Check, MessageCircle, ShoppingBasket } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Foto, ProdukToko } from "@/lib/katalog";
import { tambahKeranjang, useKeranjang } from "@/lib/keranjang";
import { rupiah } from "@/lib/pesan";
import { tanggalPanjang } from "@/lib/tanggal";
import { Gambar } from "./gambar";
import { AngkaRupiah, terbangKeKeranjang } from "./gerak";
import { Jumlah } from "./jumlah";
import { LencanaSiap } from "./kartu-produk";

export function Detail({ p, linkTanya, palingCepat }: { p: ProdukToko; linkTanya: string; palingCepat: string }) {
  const router = useRouter();
  const keranjang = useKeranjang();
  const sisa = (v: ProdukToko["varian"][number]) =>
    v.stok === null ? 999 : v.stok - keranjang.filter((k) => k.varianId === v.id).reduce((t, k) => t + k.jumlah, 0);
  const tersedia = (v: ProdukToko["varian"][number]) => v.stok === null || v.stok >= p.min;
  const [vid, setVid] = useState((p.varian.find(tersedia) ?? p.varian[0])?.id);
  const v = p.varian.find((x) => x.id === vid);
  const [pilihan, setPilihan] = useState(p.pilihan.map((x) => x.isi[0] ?? ""));
  const [catatan, setCatatan] = useState("");
  const [n, setN] = useState(p.min);
  const [masuk, setMasuk] = useState(false);
  const bingkai = useRef<HTMLDivElement>(null);

  const foto = [...p.foto, ...p.varian.flatMap((x) => (x.foto && !p.foto.some((f) => f.besar === x.foto!.besar) ? [x.foto] : []))];
  const [gbr, setGbr] = useState<Foto | undefined>(v?.foto ?? foto[0]);
  const maks = v ? Math.max(0, sisa(v)) : 0;
  const bisa = !p.habis && !!v && maks >= p.min;
  const jumlah = Math.max(p.min, Math.min(n, maks));

  useEffect(() => { if (!masuk) return; const t = setTimeout(() => setMasuk(false), 2200); return () => clearTimeout(t); }, [masuk]);

  const tambah = () => {
    if (!v || !bisa) return false;
    tambahKeranjang({ varianId: v.id, pilihan, catatan: catatan.trim(), jumlah });
    setN(p.min);
    return true;
  };

  return (
    <div className="grid gap-8 md:grid-cols-2 md:gap-12">
      <div>
        <div ref={bingkai} className="relative aspect-square overflow-hidden rounded-[18px] bg-adonan">
          <AnimatePresence initial={false}>
            <motion.div key={gbr?.besar} className="absolute inset-0" initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: "easeOut" }}>
              <Gambar foto={gbr} utama sizes="(min-width: 768px) 560px, 92vw" className="h-full w-full object-cover" />
            </motion.div>
          </AnimatePresence>
        </div>
        {foto.length > 1 && (
          <ul className="mt-3 flex flex-wrap gap-2.5">
            {foto.map((f, i) => (
              <li key={f.besar}>
                <button type="button" aria-label={`Lihat foto ${i + 1}: ${f.alt}`} aria-pressed={f.besar === gbr?.besar} onClick={() => setGbr(f)} className="block size-[72px] overflow-hidden rounded-xl border-[3px] border-transparent aria-pressed:border-tinta">
                  <Gambar foto={f} alt="" sizes="72px" className="h-full w-full object-cover" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <LencanaSiap p={p} />
        <h1 className="mt-3 text-[clamp(2.2rem,5vw,3.2rem)]">{p.nama}</h1>
        <p className="mt-3 max-w-[48ch] text-[17px] text-redup">{p.deskripsi}</p>
        {v && <p className="mt-5 font-judul text-[30px] font-bold"><AngkaRupiah nilai={v.harga} /><span className="text-[18px] font-semibold text-redup">/{p.satuan}</span></p>}

        <fieldset className="mt-6">
          <legend className="mb-2.5 font-bold">Pilih varian</legend>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {p.varian.map((x) => {
              const ada = tersedia(x) && !p.habis;
              return (
                <label key={x.id} className={`relative flex min-h-14 items-center justify-between gap-3 rounded-xl border-[1.5px] bg-white px-4 py-2.5 transition-colors has-[:checked]:border-tinta has-[:checked]:bg-adonan has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-daun ${ada ? "border-tepi" : "cursor-not-allowed! border-garis text-redup"}`}>
                  <input type="radio" name="varian" className="sr-only" checked={x.id === vid} disabled={!ada} onChange={() => { setVid(x.id); setN(p.min); if (x.foto) setGbr(x.foto); }} />
                  <span><span className={`font-semibold ${ada ? "" : "line-through"}`}>{x.nama}</span>{ada && x.stok !== null && x.stok <= 5 && <span className="block text-[14px] font-semibold text-beri">Sisa {x.stok} {p.satuan}</span>}</span>
                  <span className="text-[15px]">{ada ? rupiah(x.harga) : "Habis"}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {p.pilihan.map((x, k) => (
          <fieldset key={x.nama} className="mt-6">
            <legend className="mb-2.5 font-bold">Pilih {x.nama.toLowerCase()}</legend>
            <div className="flex flex-wrap gap-2">
              {x.isi.map((o) => (
                <label key={o} className="flex min-h-11 items-center rounded-full border-[1.5px] border-tepi bg-white px-4 text-[15px] font-semibold transition-colors has-[:checked]:border-tinta has-[:checked]:bg-tinta has-[:checked]:text-white has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-daun">
                  <input type="radio" name={`pilihan-${k}`} className="sr-only" checked={pilihan[k] === o} onChange={() => setPilihan(pilihan.map((y, j) => (j === k ? o : y)))} />{o}
                </label>
              ))}
            </div>
          </fieldset>
        ))}

        {!p.habis && (
          <label className="mt-6 block font-bold">{p.labelCatatan}{!p.custom && <span className="font-normal text-redup"> (boleh kosong)</span>}
            <textarea rows={2} maxLength={300} value={catatan} onChange={(e) => setCatatan(e.target.value)} placeholder={p.custom ? 'Misalnya: "Selamat ulang tahun, Dimas" dan lilin angka 7' : "Misalnya: dikemas untuk hadiah"} className="kolom mt-2 resize-y" />
          </label>
        )}

        {p.siap > 0 && !p.habis && <p className="mt-5 flex items-start gap-2.5"><CalendarDays aria-hidden size={22} className="flex-none" /><span>Dibuat setelah kamu pesan. Paling cepat jadi <strong>{tanggalPanjang(palingCepat)}</strong>.</span></p>}

        {p.habis ? (
          <a href={linkTanya} target="_blank" rel="noopener" className="tombol mt-7 w-full bg-daun"><MessageCircle aria-hidden size={20} />Tanya ketersediaan</a>
        ) : (
          <>
            <div className="mt-7 flex items-center justify-between gap-4 border-t border-garis pt-5">
              <Jumlah n={jumlah} min={p.min} maks={maks} ubah={setN} nama={p.nama} />
              <p className="text-right text-[15px] text-redup">Estimasi harga<br /><AngkaRupiah nilai={(v?.harga ?? 0) * jumlah} className="font-judul text-[26px] leading-none font-bold text-tinta" /></p>
            </div>
            {p.min > 1 && <p className="mt-2 text-[15px] text-redup">Minimal {p.min} {p.satuan}.</p>}
            {!bisa && <p className="mt-3 font-semibold text-beri">Semua stok varian ini sudah ada di keranjangmu.</p>}
            <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
              <button type="button" disabled={!bisa} onClick={() => { if (tambah()) { terbangKeKeranjang(bingkai.current?.querySelector("img") ?? null); setMasuk(true); } }} className="tombol-garis min-h-[54px] overflow-hidden text-[16px]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={String(masuk)} className="flex items-center gap-2" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }} transition={{ duration: 0.15 }}>
                    {masuk ? <><Check aria-hidden size={20} />Masuk keranjang</> : <><ShoppingBasket aria-hidden size={20} />Tambah ke keranjang</>}
                  </motion.span>
                </AnimatePresence>
              </button>
              <button type="button" disabled={!bisa} onClick={() => { if (tambah()) router.push("/keranjang"); }} className="tombol group min-h-[54px] bg-beri">Pesan sekarang <ArrowRight aria-hidden size={20} className="transition-transform group-hover:translate-x-1" /></button>
            </div>
            <p role="status" className="sr-only">{masuk ? `${p.nama} masuk keranjang` : ""}</p>
            <p className="mt-3 text-[15px] text-redup">Total akhir dikonfirmasi admin lewat WhatsApp.</p>
          </>
        )}

        {p.atribut.length > 0 && <dl className="mt-7 border-t border-garis">{p.atribut.map((a) => <div key={a.nama} className="flex justify-between gap-4 border-b border-garis py-3"><dt className="text-redup">{a.nama}</dt><dd className="text-right font-semibold">{a.isi}</dd></div>)}</dl>}
      </div>
    </div>
  );
}

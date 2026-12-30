import Link from "next/link";
import type { ProdukToko } from "@/lib/katalog";
import { rupiah } from "@/lib/pesan";
import { Gambar } from "./gambar";

export const labelSiap = (p: { habis: boolean; siap: number }) => (p.habis ? "Habis" : p.siap ? `Pesan H-${p.siap}` : "Siap kirim");

export function hargaMulai(p: ProdukToko) {
  const h = p.varian.map((v) => v.harga);
  if (!h.length) return "Tanya admin";
  return `${new Set(h).size > 1 ? "Mulai " : ""}${rupiah(Math.min(...h))}/${p.satuan}`;
}

export function LencanaSiap({ p }: { p: { habis: boolean; siap: number } }) {
  return <span className={`lencana ${p.habis ? "bg-[#e9e2dc] text-[#4e3b30]" : p.siap ? "bg-madu text-tinta" : "bg-[#d8f0df] text-[#0b4d2d]"}`}>{labelSiap(p)}</span>;
}

export function KartuProduk({ p, utama }: { p: ProdukToko; utama?: boolean }) {
  return (
    <Link href={`/produk/${p.slug}`} className="group block rounded-[18px]">
      <div className="relative overflow-hidden rounded-[18px] bg-adonan">
        <Gambar foto={p.foto[0]} alt="" utama={utama} sizes="(min-width: 1024px) 280px, 46vw"
          className={`aspect-square w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06] group-hover:-rotate-1 ${p.habis ? "opacity-60 grayscale" : ""}`} />
        <span className="absolute top-3 left-3"><LencanaSiap p={p} /></span>
      </div>
      <h3 className="mt-3 text-[19px] underline-offset-4 group-hover:underline sm:text-[21px]">{p.nama}</h3>
      <p className="mt-1 text-[15px] text-redup">{hargaMulai(p)}</p>
    </Link>
  );
}

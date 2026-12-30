import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Detail } from "@/components/toko/detail";
import { Butir, Deret } from "@/components/toko/gerak";
import { hargaMulai, KartuProduk, labelSiap } from "@/components/toko/kartu-produk";
import { SITUS } from "@/lib/demo";
import { semuaProduk } from "@/lib/katalog";
import { hariIni, tambahHari } from "@/lib/tanggal";
import { linkTanya } from "@/lib/tanya";

type P = { params: Promise<{ slug: string }> };
const ambil = async (p: P["params"]) => { const { slug } = await p; return (await semuaProduk()).find((x) => x.slug === slug); };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await ambil(params);
  if (!p) return {};
  const judul = `${p.nama}, ${hargaMulai(p)}`;
  const description = `${labelSiap(p)}. ${p.deskripsi}`;
  return { title: p.nama, description, openGraph: { type: "website", locale: "id_ID", title: judul, description, url: `/produk/${p.slug}` } };
}

export default async function HalamanProduk({ params }: P) {
  const p = await ambil(params);
  if (!p) notFound();
  const lain = (await semuaProduk()).filter((x) => x.id !== p.id && !x.habis)
    .sort((a, b) => Number(b.kategori.slug === p.kategori.slug) - Number(a.kategori.slug === p.kategori.slug)).slice(0, 4);
  const harga = p.varian.map((v) => v.harga);
  const ld = {
    "@context": "https://schema.org", "@type": "Product", name: p.nama, description: p.deskripsi, image: p.foto.map((f) => new URL(f.besar, SITUS).href),
    offers: { "@type": "AggregateOffer", priceCurrency: "IDR", lowPrice: Math.min(...harga), highPrice: Math.max(...harga), offerCount: harga.length, availability: `https://schema.org/${p.habis ? "OutOfStock" : p.siap ? "PreOrder" : "InStock"}` },
  };
  return (
    <div className="mx-auto max-w-6xl px-4 pt-4 pb-20 sm:px-6">
      {harga.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />}
      <nav aria-label="Lokasi halaman" className="mb-3"><ol className="flex flex-wrap items-center gap-1 text-[15px]">
        <li><Link href="/katalog" className="flex min-h-11 items-center underline-offset-4 hover:underline">Semua kue</Link></li>
        <li className="flex items-center gap-1"><ChevronRight aria-hidden size={16} /><Link href={`/kategori/${p.kategori.slug}`} className="flex min-h-11 items-center underline-offset-4 hover:underline">{p.kategori.nama}</Link></li>
      </ol></nav>
      <Detail key={p.id} p={p} linkTanya={await linkTanya(p.nama)} palingCepat={tambahHari(hariIni(), p.siap)} />
      {lain.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-7 text-[clamp(1.8rem,4vw,2.6rem)]">Kue lainnya</h2>
          <Deret as="ul" className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">{lain.map((x) => <Butir as="li" key={x.id}><KartuProduk p={x} /></Butir>)}</Deret>
        </section>
      )}
    </div>
  );
}

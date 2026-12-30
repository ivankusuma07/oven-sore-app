import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { KatalogKlien } from "@/components/toko/katalog-klien";
import { TepiRenda } from "@/components/toko/renda";
import { semuaKategori, semuaProduk } from "@/lib/katalog";

type P = { params: Promise<{ slug: string }> };
const ambil = async (p: P["params"]) => { const { slug } = await p; return (await semuaKategori()).find((k) => k.slug === slug); };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const k = await ambil(params);
  return k ? { title: k.nama, description: k.deskripsi } : {};
}

export default async function Kategori({ params }: P) {
  const k = await ambil(params);
  if (!k) notFound();
  const produk = (await semuaProduk()).filter((p) => p.kategori.slug === k.slug);
  return (
    <>
      <div className="bg-adonan">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <h1 className="text-[clamp(2.4rem,6vw,3.6rem)]">{k.nama}</h1>
          <p className="mt-3 max-w-[52ch] text-[18px]">{k.deskripsi}</p>
        </div>
      </div>
      <TepiRenda warna="var(--color-adonan)" />
      <div className="mx-auto max-w-6xl px-4 pt-8 pb-20 sm:px-6"><Suspense><KatalogKlien produk={produk} kategori={[]} /></Suspense></div>
    </>
  );
}

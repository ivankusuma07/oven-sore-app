import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { DaftarSeksi } from "@/components/toko/seksi";
import { bentukSeksi } from "@/lib/katalog";
import { cms } from "@/lib/payload";

type P = { params: Promise<{ slug: string }> };
const ambil = cache(async (slug: string) =>
  (await (await cms()).find({ collection: "halaman", where: { slug: { equals: slug }, status: { equals: "terbit" } }, limit: 1, depth: 1 })).docs[0]);

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const h = await ambil((await params).slug);
  return h ? { title: h.judul, description: h.deskripsi } : {};
}

export default async function HalamanBebas({ params }: P) {
  const h = await ambil((await params).slug);
  if (!h) notFound();
  const seksi = bentukSeksi(h.seksi);
  return (
    <>
      {seksi[0]?.jenis !== "hero" && <h1 className="sr-only">{h.judul}</h1>}
      <DaftarSeksi seksi={seksi} />
    </>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { KatalogKlien } from "@/components/toko/katalog-klien";
import { semuaKategori, semuaProduk } from "@/lib/katalog";

export const metadata: Metadata = { title: "Semua kue", description: "Cari cookies, kue kering, brownies, dan kue tart. Lihat mana yang siap kirim hari ini." };

export default async function Katalog() {
  const [produk, kategori] = await Promise.all([semuaProduk(), semuaKategori()]);
  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 pb-20 sm:px-6">
      <h1 className="mb-6 text-[clamp(2.4rem,6vw,3.6rem)]">Semua kue</h1>
      <Suspense><KatalogKlien produk={produk} kategori={kategori} /></Suspense>
    </div>
  );
}

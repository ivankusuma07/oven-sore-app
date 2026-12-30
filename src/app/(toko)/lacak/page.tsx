import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LacakKlien } from "@/components/toko/lacak-klien";
import { fitur } from "@/lib/fitur";

export const metadata: Metadata = { title: "Lacak pesanan", robots: { index: false } };

export default async function Lacak() {
  if (!(await fitur()).lacak) notFound();
  return (
    <div className="mx-auto max-w-2xl px-4 pt-12 pb-24">
      <h1 className="text-[clamp(2.4rem,6vw,3.4rem)]">Lacak pesanan</h1>
      <p className="mt-3 text-[17px] text-redup">Masukkan nomor resi yang dikirim admin lewat WhatsApp. Untuk mencoba demo ini, pakai CONTOH-0138.</p>
      <LacakKlien />
    </div>
  );
}

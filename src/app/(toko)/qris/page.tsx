import type { Metadata } from "next";
import { QrCode } from "lucide-react";
import { notFound } from "next/navigation";
import { fotoDari, pembayaran, toko } from "@/lib/katalog";

export const metadata: Metadata = { title: "Bayar dengan QRIS", robots: { index: false } };

export default async function Qris() {
  const [b, t] = await Promise.all([pembayaran(), toko()]);
  if (!b.qrisAktif) notFound();
  const f = fotoDari(b.qris);
  return (
    <div className="mx-auto max-w-md px-4 py-14 text-center">
      <h1 className="text-[40px]">Bayar dengan QRIS</h1>
      <p className="mt-3 text-[17px] text-redup">Pindai kode ini, periksa nama {t.nama}, lalu isi jumlah sesuai pesan dari admin.</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {f ? <img src={f.besar} alt={`Kode QRIS ${t.nama}`} className="mx-auto mt-8 w-full rounded-[18px] bg-white p-4" /> : (
        <div className="mt-8 grid aspect-square place-items-center rounded-[18px] border-2 border-dashed border-tepi p-8"><div><QrCode aria-hidden size={56} className="mx-auto" /><p className="mt-4 text-[17px] font-semibold">Gambar QRIS belum diunggah.</p><p className="text-redup">Pakai transfer bank, atau tanya admin lewat WhatsApp.</p></div></div>
      )}
      <p className="mt-6">Setelah membayar, kirim buktinya di chat WhatsApp.</p>
    </div>
  );
}

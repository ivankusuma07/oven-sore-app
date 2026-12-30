import type { Metadata } from "next";
import { TEMPLATE, TEMPLATE_ITEM } from "@/collections/pengaturan";
import { KeranjangKlien } from "@/components/toko/keranjang-klien";
import { MODE_DEMO, SITUS } from "@/lib/demo";
import { fitur } from "@/lib/fitur";
import { semuaProduk, templateWa, toko } from "@/lib/katalog";
import { hariIni } from "@/lib/tanggal";

export const metadata: Metadata = { title: "Keranjang", robots: { index: false } };

export default async function Keranjang() {
  const [katalog, f, w, t] = await Promise.all([semuaProduk(), fitur(), templateWa(), toko()]);
  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 pb-20 sm:px-6">
      <KeranjangKlien katalog={katalog} kurir={f.kurir} hariIni={hariIni()} demo={MODE_DEMO} cadangan={{
        nomor: w.nomor || "", item: w.item || TEMPLATE_ITEM, toko: t.nama, situs: SITUS,
        pesan: { custom: w.custom || TEMPLATE.custom, pesanSekarang: w.pesanSekarang || TEMPLATE.pesanSekarang, keranjang: w.keranjang || TEMPLATE.keranjang },
      }} />
    </div>
  );
}

import { FormPembayaran } from "@/components/admin/form-pembayaran";
import { TEMPLATE } from "@/collections/pengaturan";
import { pemilikAsli } from "@/collections/akses";
import { SITUS } from "@/lib/demo";
import { fotoDari, pembayaran, templateWa, toko } from "@/lib/katalog";
import { cms, wajibMasuk } from "@/lib/payload";
import { waktuMasuk } from "@/lib/tanggal";

export const metadata = { title: "Pembayaran" };
export default async function Halaman() {
  const [u, b, w, t] = await Promise.all([wajibMasuk(), pembayaran(), templateWa(), toko()]);
  const q = typeof b.qris === "object" ? b.qris : null;
  const riwayat = pemilikAsli(u) ? (await (await cms()).find({ collection: "riwayat-pembayaran", user: u, overrideAccess: false, limit: 20, sort: "-createdAt" })).docs : [];
  return <FormPembayaran riwayat={riwayat.map((r) => ({ id: r.id, waktu: waktuMasuk(r.createdAt), oleh: r.oleh, ringkasan: r.ringkasan }))} kunci={!pemilikAsli(u)} demo={!!u.demo} toko={t.nama} situs={SITUS} tpl={w.bayar || TEMPLATE.bayar} qris={q ? { id: q.id, url: fotoDari(q)?.sedang ?? "" } : null}
    awal={{ rekening: (b.rekening ?? []).map(({ bank, nomor, atasNama }) => ({ bank, nomor, atasNama })), qrisAktif: !!b.qrisAktif, dpAktif: !!b.dpAktif, dpPersen: String(b.dpPersen ?? 50), batasJam: String(b.batasJam ?? 24) }} />;
}

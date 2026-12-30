import { notFound } from "next/navigation";
import { DetailPesanan } from "@/components/admin/detail-pesanan";
import { aturanBayar } from "@/lib/bayar";
import { SITUS } from "@/lib/demo";
import { modul } from "@/lib/fitur";
import { templateWa, toko } from "@/lib/katalog";
import { cms, wajibMasuk } from "@/lib/payload";
import { TEMPLATE } from "@/collections/pengaturan";

export const metadata = { title: "Detail pesanan" };

export default async function Halaman({ params }: { params: Promise<{ id: string }> }) {
  const user = await wajibMasuk();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const o = await (await cms()).findByID({ collection: "permintaan-order", id, user, overrideAccess: false, disableErrors: true });
  if (!o) notFound();
  const [t, w, a] = await Promise.all([toko(), templateWa(), aturanBayar()]);
  return <DetailPesanan invoice={modul("invoice")} key={o.updatedAt} o={o} toko={t.nama} situs={SITUS} tplBayar={w.bayar || TEMPLATE.bayar} aturan={a} />;
}

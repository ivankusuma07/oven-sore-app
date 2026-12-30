import { FormTemplate } from "@/components/admin/form-template";
import { TEMPLATE, TEMPLATE_ITEM } from "@/collections/pengaturan";
import { pemilikAsli } from "@/collections/akses";
import { aturanBayar } from "@/lib/bayar";
import { SITUS } from "@/lib/demo";
import { templateWa, toko } from "@/lib/katalog";
import { wajibMasuk } from "@/lib/payload";

export const metadata = { title: "Template WhatsApp" };
export default async function Halaman() {
  const [u, w, t, a] = await Promise.all([wajibMasuk(), templateWa(), toko(), aturanBayar()]);
  const isi = Object.fromEntries(Object.entries(TEMPLATE).map(([k, v]) => [k, w[k as keyof typeof TEMPLATE] || v]));
  return <FormTemplate awal={{ ...isi, item: w.item || TEMPLATE_ITEM, nomor: w.nomor || "" }} kunciNomor={!pemilikAsli(u)} toko={t.nama} situs={SITUS} aturan={a} />;
}

import { FormPengiriman } from "@/components/admin/form-pengiriman";
import { MODE_DEMO } from "@/lib/demo";
import { cms, wajibMasuk } from "@/lib/payload";

export const metadata = { title: "Pengiriman" };
export default async function Halaman() {
  const user = await wajibMasuk();
  const g = await (await cms()).findGlobal({ slug: "pengiriman", user, overrideAccess: false });
  return <FormPengiriman demo={MODE_DEMO} awal={{ ongkir: !!g.ongkir, lacak: !!g.lacak, api: !!g.api, asal: g.asal ?? "", kurir: Array.isArray(g.kurir) ? (g.kurir as string[]) : [] }} />;
}

import { notFound } from "next/navigation";
import { aturanBayar } from "@/lib/bayar";
import { SITUS } from "@/lib/demo";
import { modul } from "@/lib/fitur";
import { invoicePdf, nomorInvoice, waLokal } from "@/lib/invoice";
import { templateWa, toko } from "@/lib/katalog";
import { cms, wajibMasuk } from "@/lib/payload";
import { kirimBerkas } from "@/lib/pdf";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await wajibMasuk();
  const id = Number((await params).id);
  if (!modul("invoice") || !Number.isInteger(id)) notFound();
  const o = await (await cms()).findByID({ collection: "permintaan-order", id, user, overrideAccess: false, disableErrors: true });
  if (!o) notFound();
  const [t, w, a] = await Promise.all([toko(), templateWa(), aturanBayar()]);
  return kirimBerkas(await invoicePdf(o, t, waLokal(w.nomor), a, SITUS), "application/pdf", `${nomorInvoice(o)}.pdf`, false);
}

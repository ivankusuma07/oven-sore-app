import "server-only";
import { TEMPLATE } from "@/collections/pengaturan";
import { templateWa, toko } from "./katalog";
import { isiTemplate, linkWa } from "./pesan";

export async function linkTanya(produk?: string) {
  const [w, t] = await Promise.all([templateWa(), toko()]);
  const tpl = produk ? w.tanyaStok || TEMPLATE.tanyaStok : w.tanyaUmum || TEMPLATE.tanyaUmum;
  return linkWa(w.nomor || "", isiTemplate(tpl, { nama_toko: t.nama, nama_produk: produk ?? "" }));
}

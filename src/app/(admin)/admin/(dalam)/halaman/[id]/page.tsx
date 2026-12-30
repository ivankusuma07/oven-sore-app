import { notFound } from "next/navigation";
import { FormHalaman } from "@/components/admin/form-halaman";
import { pilihanProduk, seksiAdmin } from "@/lib/admin-data";
import { cms, wajibPeranPemilik } from "@/lib/payload";

export const metadata = { title: "Ubah halaman" };
export default async function Halaman({ params }: { params: Promise<{ id: string }> }) {
  const user = await wajibPeranPemilik();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [h, produk] = await Promise.all([(await cms()).findByID({ collection: "halaman", id, user, overrideAccess: false, depth: 1, disableErrors: true }), pilihanProduk()]);
  if (!h) notFound();
  return <FormHalaman key={h.updatedAt} produk={produk} awal={{ id, judul: h.judul, slug: h.slug ?? "", deskripsi: h.deskripsi ?? "", terbit: h.status === "terbit", seksi: seksiAdmin(h.seksi) }} />;
}

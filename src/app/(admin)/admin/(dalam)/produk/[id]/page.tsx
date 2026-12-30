import { notFound } from "next/navigation";
import { FormProduk } from "@/components/admin/form-produk";
import { kategoriAdmin } from "@/lib/admin-data";
import { fotoDari } from "@/lib/katalog";
import { cms, wajibMasuk } from "@/lib/payload";

export const metadata = { title: "Ubah produk" };
export default async function Ubah({ params }: { params: Promise<{ id: string }> }) {
  const user = await wajibMasuk();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const c = await cms(), akses = { user, overrideAccess: false as const };
  const [p, v, kategori] = await Promise.all([
    c.findByID({ collection: "produk", id, depth: 1, disableErrors: true, ...akses }),
    c.find({ collection: "varian", where: { produk: { equals: id } }, sort: "urutan", pagination: false, depth: 0, ...akses }), kategoriAdmin(),
  ]);
  if (!p) notFound();
  const foto = (p.foto ?? []).flatMap((m) => (typeof m === "object" ? [{ id: m.id, url: fotoDari(m)?.sedang ?? "" }] : []));
  return (
    <FormProduk key={v.docs.map((x) => `${x.id}:${x.updatedAt}`).join() + p.updatedAt} kategori={kategori} foto={foto} awal={{
      id, nama: p.nama, deskripsi: p.deskripsi ?? "", kategori: typeof p.kategori === "object" ? p.kategori.id : p.kategori, satuan: p.satuan, min: String(p.minimumOrder), siap: String(p.waktuPersiapan),
      berat: p.beratKirim ? String(p.beratKirim) : "", layanan: p.layananKirim ?? "semua", custom: !!p.custom, labelCatatan: p.labelCatatan ?? "", foto: foto.map((f) => f.id),
      atribut: (p.atribut ?? []).map((a) => ({ nama: a.nama, isi: a.isi, dipilihPembeli: !!a.dipilihPembeli })),
      varian: v.docs.map((x) => ({ id: x.id, nama: x.nama, harga: String(x.harga), stok: x.stok == null ? "" : String(x.stok), stokAwal: x.stok == null ? "" : String(x.stok) })),
    }} />
  );
}

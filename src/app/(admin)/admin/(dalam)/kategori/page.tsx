import { FormKategori } from "@/components/admin/form-kategori";
import { fotoAdmin } from "@/lib/admin-data";
import { cms, wajibMasuk } from "@/lib/payload";

export const metadata = { title: "Kategori" };
export default async function Halaman() {
  const user = await wajibMasuk();
  const p = await cms(), akses = { user, overrideAccess: false as const };
  const { docs } = await p.find({ collection: "kategori", pagination: false, sort: "urutan", depth: 1, ...akses });
  const jumlah = await Promise.all(docs.map((k) => p.count({ collection: "produk", where: { kategori: { equals: k.id } }, ...akses })));
  return <FormKategori key={docs.map((k) => `${k.id}:${k.updatedAt}`).join()} awal={docs.map((k, i) => {
    const f = fotoAdmin(k.foto);
    return { k: String(k.id), id: k.id, nama: k.nama, deskripsi: k.deskripsi ?? "", tampil: k.tampil !== false, foto: f ? [f] : [], jumlah: jumlah[i].totalDocs };
  })} />;
}

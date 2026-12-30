import { FormToko } from "@/components/admin/form-toko";
import { pemilikAsli } from "@/collections/akses";
import { fotoAdmin } from "@/lib/admin-data";
import { toko } from "@/lib/katalog";
import { wajibMasuk } from "@/lib/payload";

export const metadata = { title: "Pengaturan toko" };
export default async function Halaman() {
  const [u, t] = await Promise.all([wajibMasuk(), toko()]);
  const logo = fotoAdmin(t.logo), bagikan = fotoAdmin(t.fotoBagikan);
  return <FormToko kunci={!pemilikAsli(u)} awal={{
    nama: t.nama, judulBagikan: t.judulBagikan ?? "", deskripsi: t.deskripsi ?? "", logo: logo ? [logo] : [], fotoBagikan: bagikan ? [bagikan] : [],
    warnaUtama: t.warnaUtama || "#e2a964", warnaAksen: t.warnaAksen || "#8f2438", alamat: t.alamat ?? "", linkPeta: t.linkPeta ?? "",
    jamBuka: (t.jamBuka ?? []).map((j, i) => ({ k: `j${i}`, hari: j.hari, jam: j.jam })), mediaSosial: (t.mediaSosial ?? []).map((m, i) => ({ k: `s${i}`, nama: m.nama, link: m.link })),
  }} />;
}

import { FormTampilan } from "@/components/admin/form-tampilan";
import { menuAdmin, pilihanProduk, seksiAdmin } from "@/lib/admin-data";
import { tampilan, toko } from "@/lib/katalog";

export const metadata = { title: "Tampilan website" };
export default async function Halaman() {
  const [v, t, produk] = await Promise.all([tampilan(), toko(), pilihanProduk()]);
  return <FormTampilan toko={t.nama} produk={produk} seksi={seksiAdmin(v.seksi)} menu={menuAdmin(v.menuHeader, "m")} menuBawah={menuAdmin(v.menuFooter, "f")} />;
}

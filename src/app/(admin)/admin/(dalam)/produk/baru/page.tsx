import { FormProduk } from "@/components/admin/form-produk";
import { kategoriAdmin } from "@/lib/admin-data";

export const metadata = { title: "Tambah produk" };
export default async function Baru() {
  const kategori = await kategoriAdmin();
  return <FormProduk kategori={kategori} foto={[]} awal={{ nama: "", deskripsi: "", kategori: kategori[0]?.id ?? 0, satuan: "", min: "1", siap: "0", berat: "", layanan: "semua", custom: false, labelCatatan: "", foto: [], atribut: [], varian: [{ nama: "", harga: "", stok: "" }] }} />;
}

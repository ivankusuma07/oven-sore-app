import { FormHalaman } from "@/components/admin/form-halaman";
import { pilihanProduk } from "@/lib/admin-data";
import { wajibPeranPemilik } from "@/lib/payload";

export const metadata = { title: "Tambah halaman" };
export default async function Halaman() {
  await wajibPeranPemilik();
  return <FormHalaman produk={await pilihanProduk()} awal={{ judul: "", slug: "", deskripsi: "", terbit: false, seksi: [] }} />;
}

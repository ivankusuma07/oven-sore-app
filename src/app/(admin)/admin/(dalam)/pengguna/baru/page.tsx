import { FormPengguna } from "@/components/admin/form-pengguna";
import { wajibPemilikAsli } from "@/lib/payload";

export const metadata = { title: "Tambah pengguna" };
export default async function Halaman() {
  await wajibPemilikAsli();
  return <FormPengguna sendiri={false} awal={{ nama: "", email: "", peran: "staf", sandi: "" }} />;
}

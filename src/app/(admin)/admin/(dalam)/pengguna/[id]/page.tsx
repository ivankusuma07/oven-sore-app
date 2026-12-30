import { notFound } from "next/navigation";
import { FormPengguna } from "@/components/admin/form-pengguna";
import { cms, wajibPemilikAsli } from "@/lib/payload";

export const metadata = { title: "Ubah pengguna" };
export default async function Halaman({ params }: { params: Promise<{ id: string }> }) {
  const user = await wajibPemilikAsli();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const u = await (await cms()).findByID({ collection: "pengguna", id, user, overrideAccess: false, disableErrors: true });
  if (!u || u.demo) notFound();
  return <FormPengguna key={u.updatedAt} sendiri={u.id === user.id} awal={{ id, nama: u.nama, email: u.email, peran: u.peran, sandi: "" }} />;
}

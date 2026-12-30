import { FlaskConical } from "lucide-react";
import { redirect } from "next/navigation";
import { FormMasuk } from "@/components/admin/form-masuk";
import { masukDemo } from "@/lib/aksi-admin";
import { MODE_DEMO } from "@/lib/demo";
import { toko } from "@/lib/katalog";
import { pengguna } from "@/lib/payload";

export const metadata = { title: "Masuk" };

export default async function Masuk() {
  if (await pengguna()) redirect("/admin/pesanan");
  return (
    <main className="mx-auto max-w-[420px] px-4 py-16">
      <p className="text-center font-judul text-[26px] font-bold">{(await toko()).nama}</p>
      <section className="kartu mt-5 p-6"><h1 className="mb-[18px] text-[28px]">Masuk ke admin</h1><FormMasuk /></section>
      {MODE_DEMO && (
        <section className="mt-4 rounded-[18px] bg-adonan px-6 py-[22px]">
          <h2 className="text-[21px]">Mau coba dulu?</h2>
          <p className="mt-1 mb-3.5 text-[15px]">Masuk tanpa kata sandi dan ubah apa saja. Isinya data contoh.</p>
          <form action={masukDemo}><button className="tombol-garis min-h-12 w-full"><FlaskConical aria-hidden size={18} />Masuk sebagai admin demo</button></form>
        </section>
      )}
    </main>
  );
}

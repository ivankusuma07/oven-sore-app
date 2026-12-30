import { Pencil, Plus } from "lucide-react";
import Link from "next/link";
import { KepalaHalaman } from "@/components/admin/ui";
import { cms, wajibPemilikAsli } from "@/lib/payload";

export const metadata = { title: "Pengguna" };
export default async function Halaman() {
  const user = await wajibPemilikAsli();
  const { docs } = await (await cms()).find({ collection: "pengguna", user, overrideAccess: false, pagination: false, sort: "nama", depth: 0, where: { demo: { not_equals: true } } });
  return (
    <>
      <KepalaHalaman judul="Pengguna"><Link href="/admin/pengguna/baru" className="tombol"><Plus aria-hidden />Tambah pengguna</Link></KepalaHalaman>
      <ul className="kartu max-w-3xl px-5 [&>li+li]:border-t [&>li+li]:border-garis">
        {docs.map((u) => (
          <li key={u.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3.5">
            <span className="min-w-0 flex-1"><strong>{u.nama}</strong>{u.id === user.id && " (kamu)"}<br /><span className="text-[14px] break-all text-redup">{u.email}</span></span>
            <span className="lencana bg-adonan">{u.peran === "pemilik" ? "Pemilik" : "Staf"}</span>
            <Link href={`/admin/pengguna/${u.id}`} aria-label={`Ubah ${u.nama}`} className="tombol-garis"><Pencil aria-hidden />Ubah</Link>
          </li>
        ))}
      </ul>
    </>
  );
}

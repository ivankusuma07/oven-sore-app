import { Pencil, Plus } from "lucide-react";
import Link from "next/link";
import { KepalaHalaman } from "@/components/admin/ui";
import { cms, wajibPeranPemilik } from "@/lib/payload";

export const metadata = { title: "Halaman" };
export default async function Halaman() {
  const user = await wajibPeranPemilik();
  const { docs } = await (await cms()).find({ collection: "halaman", user, overrideAccess: false, pagination: false, sort: "judul", depth: 0 });
  return (
    <>
      <KepalaHalaman judul="Halaman"><Link href="/admin/halaman/baru" className="tombol"><Plus aria-hidden />Tambah halaman</Link></KepalaHalaman>
      <ul className="kartu max-w-3xl px-5 [&>li+li]:border-t [&>li+li]:border-garis">
        {docs.map((h) => (
          <li key={h.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3.5">
            <span className="min-w-0 flex-1"><strong>{h.judul}</strong><br /><span className="text-[14px] break-all text-redup">/{h.slug}</span></span>
            <span className={`lencana ${h.status === "terbit" ? "bg-[#d8f0df] text-[#0b4d2d]" : "bg-madu"}`}>{h.status === "terbit" ? "Terbit" : "Draf"}</span>
            <Link href={`/admin/halaman/${h.id}`} aria-label={`Ubah ${h.judul}`} className="tombol-garis"><Pencil aria-hidden />Ubah</Link>
          </li>
        ))}
        {!docs.length && <li className="py-5">Belum ada halaman.</li>}
      </ul>
      <p className="mt-3.5 max-w-3xl text-[14px] text-redup">Halaman tambahan seperti Tentang kami. Supaya mudah ditemukan pembeli, tambahkan alamatnya ke menu di Tampilan website.</p>
    </>
  );
}

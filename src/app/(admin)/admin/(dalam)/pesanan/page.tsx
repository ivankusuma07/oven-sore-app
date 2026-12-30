import { Search } from "lucide-react";
import Link from "next/link";
import type { Where } from "payload";
import { KepalaHalaman } from "@/components/admin/ui";
import { cms, wajibMasuk } from "@/lib/payload";
import { rupiah } from "@/lib/pesan";
import { LencanaStatus, STATUS_PESANAN } from "@/lib/status";
import { tanggalPanjang, waktuMasuk } from "@/lib/tanggal";

export const metadata = { title: "Pesanan" };

export default async function Pesanan({ searchParams }: { searchParams: Promise<{ cari?: string; status?: string; hal?: string }> }) {
  const user = await wajibMasuk();
  const q = await searchParams;
  const cari = String(q.cari ?? "").trim();
  const status = STATUS_PESANAN.find((s) => s[0] === q.status)?.[0];
  const p = await cms();
  const opsi = { collection: "permintaan-order" as const, user, overrideAccess: false as const };
  const kata: Where = cari ? { or: [{ nomor: { like: cari } }, { nama: { like: cari } }] } : {};
  const [hasil, ...n] = await Promise.all([
    p.find({ ...opsi, where: status ? { and: [kata, { status: { equals: status } }] } : kata, limit: 30, page: Math.max(1, Number(q.hal) || 1), sort: "-createdAt" }),
    ...STATUS_PESANAN.map((s) => p.count({ ...opsi, where: { status: { equals: s[0] } } })),
  ]);
  const ke = (x: Record<string, string | undefined>) => "?" + new URLSearchParams(Object.entries({ cari, status, ...x }).filter((e): e is [string, string] => !!e[1]));
  const saring = [["", "Semua", n.reduce((t, x) => t + x.totalDocs, 0)] as const, ...STATUS_PESANAN.map((s, i) => [s[0], s[1], n[i].totalDocs] as const)];
  return (
    <>
      <KepalaHalaman judul="Pesanan" />
      <div className="kartu overflow-hidden">
        <div className="flex flex-col gap-3 p-3.5">
          <form className="flex gap-2">{status && <input type="hidden" name="status" value={status} />}<input type="search" name="cari" aria-label="Cari pesanan" placeholder="Cari nomor atau nama pembeli" defaultValue={cari} className="kolom" /><button className="tombol-garis min-h-12" aria-label="Cari"><Search aria-hidden size={20} /></button></form>
          <nav aria-label="Status pesanan" className="flex flex-wrap gap-1.5">
            {saring.map(([v, l, j]) => <Link key={v} href={ke({ status: v || undefined })} aria-current={(status ?? "") === v ? "true" : undefined} className={`flex min-h-11 items-center rounded-[10px] px-3.5 text-[15px] font-semibold ${(status ?? "") === v ? "bg-madu" : "hover:bg-latar"}`}>{l} {j}</Link>)}
          </nav>
        </div>
        <ul>
          {hasil.docs.map((o) => {
            const s = LencanaStatus(o.status);
            return (
              <li key={o.id}><Link href={`/admin/pesanan/${o.id}`} className="grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-2 border-t border-garis p-3.5 text-[15px] hover:bg-latar md:grid-cols-[130px_1fr_190px_96px]">
                <span><strong>{o.nomor || "Tanpa nomor"}</strong><br /><span className="text-[14px] text-redup">{waktuMasuk(o.createdAt)}</span></span>
                <span className="order-3 col-span-2 min-w-0 md:order-none md:col-span-1"><strong>{o.nama}</strong><br /><span className="text-redup">{o.item.map((i) => `${i.jumlah} ${i.nama}`).join(", ")}</span></span>
                <span className="order-4 md:order-none"><strong>{rupiah(o.estimasiTotal)}</strong><br /><span className="text-[14px] text-redup">{tanggalPanjang(o.tanggal)}</span></span>
                <span className="order-2 md:order-none"><span className={`lencana ${s[2]}`}>{s[1]}</span></span>
              </Link></li>
            );
          })}
        </ul>
        {!hasil.docs.length && <p className="border-t border-garis px-3.5 py-5">Tidak ada pesanan yang cocok.</p>}
        {hasil.totalPages > 1 && <div className="flex items-center justify-between border-t border-garis p-3.5">{hasil.hasPrevPage ? <Link className="tombol-garis" href={ke({ hal: String(hasil.prevPage) })}>Lebih baru</Link> : <span />}<span className="text-[14px] text-redup">Halaman {hasil.page} dari {hasil.totalPages}</span>{hasil.hasNextPage ? <Link className="tombol-garis" href={ke({ hal: String(hasil.nextPage) })}>Lebih lama</Link> : <span />}</div>}
      </div>
      <p className="mt-3.5 text-[14px] text-redup">Pesanan tercatat saat pembeli menekan tombol pesan. Cocokkan nomornya dengan chat WhatsApp sebelum diproses.</p>
    </>
  );
}

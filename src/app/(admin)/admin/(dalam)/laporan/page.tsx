import { ArrowDownRight, ArrowUpRight, FileSpreadsheet, FileText } from "lucide-react";
import Link from "next/link";
import { GrafikPenjualan } from "@/components/admin/grafik";
import { Kartu, KepalaHalaman, Kolom } from "@/components/admin/ui";
import { JENIS_PERIODE, rentang } from "@/lib/laporan";
import { CATATAN, uang } from "@/lib/laporan-berkas";
import { ambilLaporan } from "@/lib/laporan-data";
import { hariIni } from "@/lib/tanggal";

export const metadata = { title: "Laporan" };

export default async function Halaman({ searchParams }: { searchParams: Promise<{ p?: string; dari?: string; sampai?: string }> }) {
  const { w, kini: l, dulu } = await ambilLaporan(await searchParams);
  const q = w.jenis === "khusus" ? `dari=${w.dari}&sampai=${w.sampai}` : `p=${w.jenis}`;
  const angka: [string, string, number?, number?][] = [
    ["Penjualan produk", uang(l.penjualan), l.penjualan, dulu.penjualan], ["Pesanan terjual", String(l.jumlah), l.jumlah, dulu.jumlah], ["Rata-rata per pesanan", uang(l.rata), l.rata, dulu.rata],
    ["Uang masuk", uang(l.uangMasuk), l.uangMasuk, dulu.uangMasuk], ["Ongkir ditagih", uang(l.ongkir)], ["Belum dibayar", uang(l.belum)],
  ];
  const teratas = l.produk[0]?.nilai || 1;
  return (
    <>
      <KepalaHalaman judul="Laporan">
        <a href={`/admin/laporan/pdf?${q}`} download className="tombol"><FileText aria-hidden />Unduh PDF</a>
        <a href={`/admin/laporan/excel?${q}`} download className="tombol-garis"><FileSpreadsheet aria-hidden />Unduh Excel</a>
      </KepalaHalaman>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <nav aria-label="Periode" className="flex flex-wrap gap-2">
          {JENIS_PERIODE.map(([v, n]) => <Link key={v} href={`?p=${v}`} aria-current={w.jenis === v ? "true" : undefined} className={`flex min-h-12 items-center rounded-full border-[1.5px] px-4 text-[15px] font-semibold ${w.jenis === v ? "border-tinta bg-tinta text-white" : "border-tepi bg-white"}`}>{n}</Link>)}
        </nav>
        <form key={q} className="flex flex-wrap items-end gap-2.5">
          <Kolom label="Dari"><input type="date" name="dari" required defaultValue={w.dari} max={hariIni()} className="kolom" /></Kolom>
          <Kolom label="Sampai"><input type="date" name="sampai" required defaultValue={w.sampai} max={hariIni()} className="kolom" /></Kolom>
          <button className="tombol-garis">Terapkan</button>
        </form>
      </div>
      <p className="mb-3 text-[15px]"><strong>{rentang(w.dari, w.sampai)}</strong><span className="text-redup">, dibandingkan dengan {rentang(w.pembanding.dari, w.pembanding.sampai)}</span></p>
      <dl className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-3">
        {angka.map(([n, v, a, b]) => (
          <div key={n} className="kartu flex flex-col p-4 sm:p-5">
            <dt className="text-[14px] text-redup sm:text-[15px]">{n}</dt>
            <dd className="font-judul text-[clamp(1.2rem,4.6vw,1.75rem)] leading-tight font-bold">{v}</dd>
            {a !== undefined && b !== undefined && <dd className="mt-1 text-[14px]"><Beda a={a} b={b} /></dd>}
          </div>
        ))}
      </dl>
      {l.jumlah ? (
        <div className="grid items-start gap-5 xl:grid-cols-[1.5fr_1fr]">
          <div className="grid min-w-0 gap-5">
            <Kartu judul={`Penjualan per ${l.grafik.per}`} ket="Harga produk, tidak termasuk ongkir."><GrafikPenjualan g={l.grafik} /></Kartu>
            <Kartu judul="Diambil atau diantar">
              <dl className="grid grid-cols-2 gap-4">{([["Diambil di toko", l.ambil], ["Diantar", l.antar]] as const).map(([n, x]) => <div key={n}><dt className="text-[15px] text-redup">{n}</dt><dd><strong className="text-[18px]">{x.jumlah} pesanan</strong><br />{uang(x.nilai)}</dd></div>)}</dl>
            </Kartu>
          </div>
          <Kartu judul="Produk terlaris">
            <ol className="grid gap-4">
              {l.produk.slice(0, 10).map((p) => (
                <li key={p.nama}>
                  <div className="flex justify-between gap-3 text-[15px]"><span className="min-w-0"><strong>{p.nama}</strong><br /><span className="text-redup">{p.jumlah} {p.satuan}</span></span><strong className="flex-none">{uang(p.nilai)}</strong></div>
                  <span aria-hidden className="mt-1.5 block h-2 rounded-r-[4px] bg-[#a35a1f]" style={{ width: `${Math.max(1, (p.nilai / teratas) * 100)}%` }} />
                </li>
              ))}
            </ol>
          </Kartu>
        </div>
      ) : <Kartu><p>Belum ada penjualan di periode ini. Pesanan masuk ke laporan setelah statusnya diubah ke Dibayar.</p></Kartu>}
      <p className="mt-4 max-w-3xl text-[14px] text-redup">{CATATAN} Pesanan dihitung pada tanggal statusnya menjadi Dibayar. Uang masuk dihitung pada tanggal pembayarannya dicatat, termasuk DP.</p>
    </>
  );
}

function Beda({ a, b }: { a: number; b: number }) {
  if (!b) return <span className="text-redup">{a ? "Sebelumnya kosong" : "Sama seperti sebelumnya"}</span>;
  const p = Math.round(((a - b) / Math.abs(b)) * 100);
  if (!p) return <span className="text-redup">Sama seperti sebelumnya</span>;
  const I = p > 0 ? ArrowUpRight : ArrowDownRight;
  return <span className={`inline-flex items-center gap-1 font-semibold ${p > 0 ? "text-[#0b4d2d]" : "text-[#8f2438]"}`}><I aria-hidden size={16} />{p > 0 ? "Naik" : "Turun"} {Math.abs(p)}%</span>;
}

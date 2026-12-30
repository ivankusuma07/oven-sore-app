import { type Laporan, rentang, ringkas, skala } from "@/lib/laporan";
import { rupiah } from "@/lib/pesan";

/** Grafik batang satu seri. Nilai muncul saat disentuh atau disorot, dan angka lengkapnya ada di tabel. */
export function GrafikPenjualan({ g }: { g: Laporan["grafik"] }) {
  const s = skala(Math.max(...g.batang.map((b) => b.nilai))), maks = s.at(-1) || 1, n = g.batang.length, lompat = Math.ceil(n / 7);
  return (
    <>
      <div aria-hidden className="grid grid-cols-[auto_1fr] gap-x-2.5 pt-3 text-[13px] text-redup">
        <div className="relative h-52 w-12">{s.map((x) => <span key={x} className="absolute right-0 translate-y-1/2 leading-none" style={{ bottom: `${(x / maks) * 100}%` }}>{ringkas(x)}</span>)}</div>
        <div className="relative h-52">
          {s.map((x) => <span key={x} className="absolute inset-x-0 h-px bg-garis" style={{ bottom: `${(x / maks) * 100}%` }} />)}
          <div className="absolute inset-0 flex">
            {g.batang.map((b, i) => (
              <div key={b.dari} className="group relative flex h-full min-w-0 flex-1 items-end justify-center px-px hover:bg-tinta/5">
                <span className="w-full max-w-6 rounded-t-[4px] bg-[#a35a1f] group-hover:bg-tinta" style={{ height: `${(b.nilai / maks) * 100}%` }} />
                <span className={`pointer-events-none absolute bottom-full z-10 mb-1 hidden w-max max-w-[210px] rounded-lg bg-tinta px-3 py-2 text-left leading-snug text-white group-hover:block ${i < n / 3 ? "left-0" : i > (n * 2) / 3 ? "right-0" : "left-1/2 -translate-x-1/2"}`}><strong className="text-[15px]">{rupiah(b.nilai)}</strong><br />{b.jumlah} pesanan<br />{rentang(b.dari, b.sampai)}</span>
              </div>
            ))}
          </div>
        </div>
        <span />
        <div className="mt-2 flex">{g.batang.map((b, i) => <span key={b.dari} className="relative h-4 min-w-0 flex-1">{i % lompat === 0 && <span className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap ${(i / lompat) % 2 ? "max-sm:hidden" : ""}`}>{b.label}</span>}</span>)}</div>
      </div>
      <details className="mt-3">
        <summary className="flex min-h-11 items-center text-[15px] font-semibold">Lihat angkanya</summary>
        <table className="w-full text-[15px]"><thead><tr className="text-left text-redup"><th className="py-2 font-semibold">Tanggal</th><th className="py-2 text-right font-semibold">Pesanan</th><th className="py-2 text-right font-semibold">Penjualan</th></tr></thead>
          <tbody>{g.batang.filter((b) => b.jumlah).map((b) => <tr key={b.dari} className="border-t border-garis"><td className="py-2">{rentang(b.dari, b.sampai)}</td><td className="py-2 text-right">{b.jumlah}</td><td className="py-2 text-right">{rupiah(b.nilai)}</td></tr>)}</tbody></table>
      </details>
    </>
  );
}

import { hariIni, tambahHari, tanggalValid } from "./tanggal";

export const TERJUAL = ["dibayar", "dikirim", "selesai"];

/** Tanggal sebuah pesanan dihitung sebagai penjualan. Hilang jika statusnya kembali ke sebelum dibayar. */
export const tanggalJual = (status: string, lama: string | null | undefined, kini: string) =>
  TERJUAL.includes(status) ? lama || kini : status === "batal" ? lama || null : null;

export type PesananLaporan = {
  nomor: string; nama: string; status: string; pengiriman: string; ongkir: number; dibayar: number; dibayarPada: string | null;
  item: { slug: string; nama: string; varian: string; satuan: string; harga: number; jumlah: number }[];
  kas: { tanggal: string; jumlah: number }[];
};

export const JENIS_PERIODE = [["hari", "Hari ini"], ["minggu", "Minggu ini"], ["bulan", "Bulan ini"], ["lalu", "Bulan lalu"]] as const;
export type Periode = { jenis: string; dari: string; sampai: string; pembanding: { dari: string; sampai: string } };
const MAKS_HARI = 731;

export const jarakHari = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400e3);
const awalBulan = (iso: string) => iso.slice(0, 8) + "01";
const bulanSebelum = (iso: string) => awalBulan(tambahHari(awalBulan(iso), -1));

export function periode(q: { p?: string; dari?: string; sampai?: string }, kini = hariIni()): Periode {
  const lebih = (dari: string, sampai: string) => ({ dari: tambahHari(dari, -(jarakHari(dari, sampai) + 1)), sampai: tambahHari(dari, -1) });
  if (q.dari && q.sampai && tanggalValid(q.dari) && tanggalValid(q.sampai)) {
    let [dari, sampai] = q.dari <= q.sampai ? [q.dari, q.sampai] : [q.sampai, q.dari];
    if (sampai > kini) sampai = kini;
    if (dari > sampai) dari = sampai;
    if (jarakHari(dari, sampai) >= MAKS_HARI) dari = tambahHari(sampai, 1 - MAKS_HARI);
    return { jenis: "khusus", dari, sampai, pembanding: lebih(dari, sampai) };
  }
  if (q.p === "hari") return { jenis: "hari", dari: kini, sampai: kini, pembanding: lebih(kini, kini) };
  if (q.p === "minggu") {
    const senin = tambahHari(kini, -((new Date(kini + "T00:00:00Z").getUTCDay() + 6) % 7));
    return { jenis: "minggu", dari: senin, sampai: kini, pembanding: { dari: tambahHari(senin, -7), sampai: tambahHari(kini, -7) } };
  }
  const awal = awalBulan(kini), sebelum = bulanSebelum(kini);
  if (q.p === "lalu") {
    const s2 = bulanSebelum(sebelum);
    return { jenis: "lalu", dari: sebelum, sampai: tambahHari(awal, -1), pembanding: { dari: s2, sampai: tambahHari(sebelum, -1) } };
  }
  const setara = tambahHari(sebelum, jarakHari(awal, kini)), akhir = tambahHari(awal, -1);
  return { jenis: "bulan", dari: awal, sampai: kini, pembanding: { dari: sebelum, sampai: setara > akhir ? akhir : setara } };
}

export const nilaiProduk = (o: PesananLaporan) => o.item.reduce((t, i) => t + i.harga * i.jumlah, 0);
const hariWib = (iso: string) => hariIni(new Date(iso));

export function hitungLaporan(semua: PesananLaporan[], dari: string, sampai: string) {
  const dalam = (iso: string | null) => { if (!iso) return false; const h = hariWib(iso); return h >= dari && h <= sampai; };
  const pesanan = semua.filter((o) => TERJUAL.includes(o.status) && dalam(o.dibayarPada)).sort((a, b) => a.dibayarPada!.localeCompare(b.dibayarPada!));
  const kas = semua.flatMap((o) => o.kas.filter((k) => dalam(k.tanggal)).map((k) => ({ ...k, nomor: o.nomor, nama: o.nama }))).sort((a, b) => a.tanggal.localeCompare(b.tanggal));
  const penjualan = pesanan.reduce((t, o) => t + nilaiProduk(o), 0), ongkir = pesanan.reduce((t, o) => t + o.ongkir, 0);
  const per = new Map<string, { nama: string; satuan: string; jumlah: number; nilai: number }>();
  for (const i of pesanan.flatMap((o) => o.item)) {
    if (!i.jumlah) continue;
    const x = per.get(i.slug) ?? { nama: i.nama, satuan: i.satuan, jumlah: 0, nilai: 0 };
    x.jumlah += i.jumlah; x.nilai += i.harga * i.jumlah;
    per.set(i.slug, x);
  }
  const cara = (c: string) => { const l = pesanan.filter((o) => o.pengiriman === c); return { jumlah: l.length, nilai: l.reduce((t, o) => t + nilaiProduk(o), 0) }; };
  return {
    pesanan, kas, penjualan, ongkir, jumlah: pesanan.length, rata: pesanan.length ? Math.round(penjualan / pesanan.length) : 0,
    uangMasuk: kas.reduce((t, k) => t + k.jumlah, 0),
    belum: pesanan.reduce((t, o) => t + Math.max(0, nilaiProduk(o) + o.ongkir - o.dibayar), 0),
    produk: [...per.values()].sort((a, b) => b.nilai - a.nilai), ambil: cara("ambil"), antar: cara("antar"), grafik: kelompokkan(pesanan, dari, sampai),
  };
}
export type Laporan = ReturnType<typeof hitungLaporan>;

const tgl = (iso: string, o: Intl.DateTimeFormatOptions) => new Date(iso + "T00:00:00Z").toLocaleDateString("id-ID", { timeZone: "UTC", ...o });
export const tanggalPendek = (iso: string) => tgl(iso, { day: "numeric", month: "short" });
export const tanggalSedang = (iso: string) => tgl(iso, { day: "numeric", month: "long", year: "numeric" });
export const rentang = (a: string, b: string) => (a === b ? tanggalSedang(a) : `${tanggalSedang(a)} sampai ${tanggalSedang(b)}`);

/** Harian sampai 31 hari, mingguan sampai sekitar 4 bulan, selebihnya bulanan. Hari tanpa penjualan tetap muncul. */
function kelompokkan(pesanan: PesananLaporan[], dari: string, sampai: string) {
  const n = jarakHari(dari, sampai) + 1, per = n <= 31 ? "hari" : n <= 124 ? "minggu" : "bulan";
  const batang: { dari: string; sampai: string; label: string; nilai: number; jumlah: number }[] = [];
  for (let a = dari; a <= sampai; ) {
    const penuh = per === "hari" ? a : per === "minggu" ? tambahHari(a, 6) : tambahHari(awalBulan(tambahHari(awalBulan(a), 32)), -1);
    const b = penuh > sampai ? sampai : penuh;
    batang.push({ dari: a, sampai: b, label: per === "bulan" ? tgl(a, { month: "short", year: "2-digit" }) : tanggalPendek(a), nilai: 0, jumlah: 0 });
    a = tambahHari(b, 1);
  }
  for (const o of pesanan) {
    const h = hariWib(o.dibayarPada!), x = batang.find((y) => h >= y.dari && h <= y.sampai);
    if (x) { x.nilai += nilaiProduk(o); x.jumlah++; }
  }
  return { per, batang } as const;
}

/** Batas atas sumbu yang bulat, dibagi empat. */
export function skala(maks: number) {
  if (maks <= 0) return [0];
  const kasar = maks / 4, p = 10 ** Math.floor(Math.log10(kasar)), langkah = [1, 2, 2.5, 5, 10].find((x) => x * p >= kasar)! * p;
  return Array.from({ length: Math.ceil(maks / langkah) + 1 }, (_, i) => i * langkah);
}
const koma = (n: number) => n.toLocaleString("id-ID", { maximumFractionDigits: 1 });
export const ringkas = (n: number) => (n >= 1e9 ? `${koma(n / 1e9)} M` : n >= 1e6 ? `${koma(n / 1e6)} jt` : n >= 1e3 ? `${koma(n / 1e3)} rb` : koma(n));

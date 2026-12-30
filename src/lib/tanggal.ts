// Semua tanggal toko memakai waktu Indonesia Barat, ditulis sebagai "YYYY-MM-DD".
const WIB = "Asia/Jakarta";

export const hariIni = (d = new Date()) => d.toLocaleDateString("en-CA", { timeZone: WIB });

export function tambahHari(iso: string, n: number) {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export const tanggalValid = (iso: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(iso) &&
  !Number.isNaN(Date.parse(iso + "T00:00:00Z")) &&
  tambahHari(iso, 0) === iso;

export const tanggalPanjang = (iso: string) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("id-ID", {
    timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric",
  });

export function waktuMasuk(iso: string) {
  const d = new Date(iso);
  const jam = d.toLocaleTimeString("id-ID", { timeZone: WIB, hour: "2-digit", minute: "2-digit" });
  const hari = hariIni(d);
  if (hari === hariIni()) return `Hari ini, ${jam}`;
  if (hari === tambahHari(hariIni(), -1)) return `Kemarin, ${jam}`;
  return `${d.toLocaleDateString("id-ID", { timeZone: WIB, day: "numeric", month: "short" })}, ${jam}`;
}

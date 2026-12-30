import assert from "node:assert/strict";
import { test } from "node:test";
import { TEMPLATE, TEMPLATE_ITEM } from "../src/collections/pengaturan";
import { periksaItem, periksaPembeli, type ItemLengkap } from "../src/lib/order";
import { hitungBayar, linkWa, nomorWa, susunInfoBayar, susunPesanan, waValid } from "../src/lib/pesan";
import { targetStok } from "../src/lib/stok";
import { hariIni, tambahHari, tanggalPanjang } from "../src/lib/tanggal";

const info = { nama_toko: "Nama Toko", nama_pembeli: "Rina", no_order: "OS-0142", tanggal: "Sabtu, 16 Januari 2027", pengiriman: "Diantar ke Bandung", alamat: "Jl. Contoh No. 12, RT 03/RW 05, dekat taman", ongkir: "dikonfirmasi admin" };
const items = [
  { nama: "Cookies Campur", varian: "Isi 12", jumlah: 2, satuan: "box", harga: 95000, url: "https://namatoko.id/produk/cookies-campur" },
  { nama: "Kue Ulang Tahun Custom", varian: "20 cm, cokelat", catatan: 'tulisan "Selamat ulang tahun, Dimas" & lilin 7', jumlah: 1, satuan: "loyang", harga: 350000, url: "https://namatoko.id/produk/kue-ulang-tahun-custom" },
];

test("pesan sama persis dengan contoh di brief", () => {
  assert.equal(susunPesanan({ pesan: TEMPLATE.keranjang, item: TEMPLATE_ITEM }, items, info), `Halo Nama Toko, saya Rina ingin memesan:
No. permintaan: OS-0142

1. Cookies Campur
Varian: Isi 12
Jumlah: 2 box
Harga: Rp95.000/box
Subtotal: Rp190.000
https://namatoko.id/produk/cookies-campur

2. Kue Ulang Tahun Custom
Varian: 20 cm, cokelat
Catatan: tulisan "Selamat ulang tahun, Dimas" & lilin 7
Jumlah: 1 loyang
Harga: Rp350.000/loyang
Subtotal: Rp350.000
https://namatoko.id/produk/kue-ulang-tahun-custom

Ongkir: dikonfirmasi admin
Estimasi total: Rp540.000
Tanggal: Sabtu, 16 Januari 2027
Pengiriman: Diantar ke Bandung
Alamat: Jl. Contoh No. 12, RT 03/RW 05, dekat taman

Mohon konfirmasi ketersediaannya. Terima kasih.`);
});
test("baris kosong hilang dan kurung dari pembeli tidak diisi ulang", () => {
  const p = susunPesanan({ pesan: TEMPLATE.keranjang, item: TEMPLATE_ITEM }, [{ ...items[0], catatan: "{total}" }], { ...info, no_order: "", alamat: "" });
  assert.ok(!p.includes("No. permintaan") && !p.includes("Alamat") && p.includes("Catatan: {total}"));
});
test("link membawa & dan baris baru dengan utuh", () => {
  assert.equal(new URL(linkWa("0812-3456-7890", "a & b\nc")).searchParams.get("text"), "a & b\nc");
});
test("nomor WhatsApp", () => {
  for (const n of ["0812-3456-7890", "62 812 3456 7890", "+62 812-3456-7890"]) { assert.ok(waValid(n), n); assert.equal(nomorWa(n), "6281234567890"); }
  for (const n of ["", "812345", "0212345678", "+1 555 123 4567", "0812abc34567", "08123"]) assert.ok(!waValid(n), n);
});
test("info pembayaran: DP hanya untuk pre-order", () => {
  const a = { rekening: [{ bank: "BANK", nomor: "123", atasNama: "Toko" }], qrisAktif: true, dpAktif: true, dpPersen: 50, batasJam: 24 };
  assert.deepEqual(hitungBayar(562000, true, a), { jenis: "DP 50%", jumlah: 281000 });
  assert.equal(hitungBayar(562000, false, a).jumlah, 562000);
  assert.equal(hitungBayar(562000, true, { ...a, dpAktif: false }).jumlah, 562000);
  const p = susunInfoBayar(TEMPLATE.bayar, { toko: "T", nama: "Rina", nomor: "OS-0142", total: 562000, adaPreorder: true, situs: "https://namatoko.id" }, a);
  assert.ok(p.includes("DP 50%: Rp281.000") && p.includes("BANK 123 a.n. Toko") && p.includes("QRIS: https://namatoko.id/qris"));
  assert.ok(!susunInfoBayar(TEMPLATE.bayar, { toko: "T", nama: "R", nomor: "1", total: 1, adaPreorder: true, situs: "x" }, { ...a, qrisAktif: false }).includes("QRIS"));
});
test("tanggal dan data pembeli", () => {
  assert.equal(hariIni(new Date("2027-01-01T18:00:00Z")), "2027-01-02");
  assert.equal(tambahHari("2026-12-31", 2), "2027-01-02");
  assert.equal(tanggalPanjang("2027-01-16"), "Sabtu, 16 Januari 2027");
  const d = { nama: "Rina", wa: "081234567890", tanggal: "2027-01-02", pengiriman: "ambil" as const, kecamatan: "", alamat: "", kurir: "" };
  assert.deepEqual(periksaPembeli(d, 2, "2026-12-31"), {});
  assert.ok(periksaPembeli(d, 3, "2026-12-31").tanggal);
  assert.ok(periksaPembeli({ ...d, tanggal: "2027-02-30" }, 0, "2026-12-31").tanggal);
  const g = periksaPembeli({ ...d, wa: "123", pengiriman: "antar" }, 0, "2026-12-31");
  assert.ok(g.wa && g.alamat && g.kecamatan);
});
test("jumlah: minimum, stok gabungan, habis, dan pilihan", () => {
  const i = (jumlah: number, stok: number | null = 5, x = {}) => ({ varianId: 1, pilihan: [], catatan: "", jumlah, satuanVarian: "A", varian: { id: 1, nama: "A", harga: 1, stok, foto: null }, produk: { nama: "Kue", min: 2, satuan: "box", habis: false, pilihan: [], siap: 0, ...x } }) as unknown as ItemLengkap;
  assert.equal(periksaItem([i(2)]), undefined);
  assert.match(periksaItem([i(1)])!, /minimal/);
  assert.match(periksaItem([i(6)])!, /tinggal 5/);
  assert.match(periksaItem([i(3), i(3)])!, /tinggal 5/);
  assert.match(periksaItem([i(2, 0)])!, /habis/);
  assert.match(periksaItem([i(2, null, { pilihan: [{ nama: "Rasa", isi: ["Vanila"] }] })])!, /Pilih rasa/);
  assert.match(periksaItem([i(2.5)])!, /minimal/);
});
test("stok hanya berkurang sekali", () => {
  assert.equal(targetStok("baru", 3, 0, false), 0);
  assert.equal(targetStok("dibayar", 3, 0, false), 3);
  assert.equal(targetStok("baru", 3, 3, true), 3);
  assert.equal(targetStok("batal", 3, 3, true), 0);
});

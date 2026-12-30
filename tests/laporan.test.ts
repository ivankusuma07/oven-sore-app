import assert from "node:assert/strict";
import { test } from "node:test";
import { hitungLaporan, periode, type PesananLaporan, skala, tanggalJual } from "../src/lib/laporan";

const o = (x: Partial<PesananLaporan>): PesananLaporan => ({
  nomor: "OS-1", nama: "Rina", status: "dibayar", pengiriman: "ambil", ongkir: 0, dibayar: 0, dibayarPada: "2026-12-10T03:00:00Z",
  item: [{ slug: "brownies", nama: "Brownies", varian: "", satuan: "loyang", harga: 65000, jumlah: 2 }], kas: [], ...x,
});

test("hanya pesanan yang dibayar, dikirim, atau selesai dihitung sebagai penjualan", () => {
  const l = hitungLaporan(["baru", "dihubungi", "dibayar", "dikirim", "selesai", "batal"].map((status) => o({ status })), "2026-12-01", "2026-12-31");
  assert.equal(l.jumlah, 3);
  assert.equal(l.penjualan, 390000);
});

test("ongkir terpisah dari penjualan, dan sisa memperhitungkan DP", () => {
  const l = hitungLaporan([o({ ongkir: 10000, dibayar: 70000, pengiriman: "antar", kas: [{ tanggal: "2026-12-10T03:00:00Z", jumlah: 70000 }] })], "2026-12-01", "2026-12-31");
  assert.deepEqual([l.penjualan, l.ongkir, l.uangMasuk, l.belum, l.antar.jumlah], [130000, 10000, 70000, 70000, 1]);
});

test("DP dan pelunasan masuk ke bulannya masing-masing, termasuk pengembalian uang", () => {
  const x = [
    o({ dibayar: 130000, dibayarPada: "2026-11-30T05:00:00Z", kas: [{ tanggal: "2026-11-30T05:00:00Z", jumlah: 65000 }, { tanggal: "2026-12-02T05:00:00Z", jumlah: 65000 }] }),
    o({ status: "batal", kas: [{ tanggal: "2026-11-05T05:00:00Z", jumlah: 50000 }, { tanggal: "2026-12-05T05:00:00Z", jumlah: -50000 }] }),
  ];
  const nov = hitungLaporan(x, "2026-11-01", "2026-11-30"), des = hitungLaporan(x, "2026-12-01", "2026-12-31");
  assert.deepEqual([nov.jumlah, nov.uangMasuk, des.jumlah, des.uangMasuk], [1, 115000, 0, 15000]);
});

test("batas hari memakai waktu Indonesia Barat", () => {
  const l = [o({ dibayarPada: "2026-12-09T17:30:00Z" })]; // 10 Desember pukul 00.30 WIB
  assert.equal(hitungLaporan(l, "2026-12-10", "2026-12-10").jumlah, 1);
  assert.equal(hitungLaporan(l, "2026-12-09", "2026-12-09").jumlah, 0);
});

test("grafik mencakup seluruh periode dan jumlahnya sama dengan penjualan", () => {
  const l = [o({}), o({ dibayarPada: "2026-10-01T03:00:00Z" })];
  for (const [a, b, per, n] of [["2026-12-01", "2026-12-31", "hari", 31], ["2026-10-01", "2026-12-31", "minggu", 14], ["2026-01-15", "2026-12-31", "bulan", 12]] as const) {
    const x = hitungLaporan(l, a, b);
    assert.deepEqual([x.grafik.per, x.grafik.batang.length], [per, n]);
    assert.equal(x.grafik.batang.reduce((t, y) => t + y.nilai, 0), x.penjualan);
    assert.equal(x.grafik.batang.at(-1)!.sampai, b);
  }
});

test("periode dan pembandingnya", () => {
  const p = (q: object, kini: string) => { const { dari, sampai, pembanding } = periode(q, kini); return [dari, sampai, pembanding.dari, pembanding.sampai]; };
  assert.deepEqual(p({ p: "minggu" }, "2026-12-30"), ["2026-12-28", "2026-12-30", "2026-12-21", "2026-12-23"]);
  assert.deepEqual(p({}, "2026-12-30"), ["2026-12-01", "2026-12-30", "2026-11-01", "2026-11-30"]);
  assert.deepEqual(p({ p: "bulan" }, "2027-03-31"), ["2027-03-01", "2027-03-31", "2027-02-01", "2027-02-28"]);
  assert.deepEqual(p({ p: "lalu" }, "2027-01-05"), ["2026-12-01", "2026-12-31", "2026-11-01", "2026-11-30"]);
  assert.deepEqual(p({ dari: "2026-12-10", sampai: "2026-12-01" }, "2026-12-30"), ["2026-12-01", "2026-12-10", "2026-11-21", "2026-11-30"]);
  assert.deepEqual(p({ dari: "2026-12-29", sampai: "2030-01-01" }, "2026-12-30").slice(0, 2), ["2026-12-29", "2026-12-30"]);
  assert.equal(periode({ dari: "ngawur", sampai: "2026-12-01" }, "2026-12-30").jenis, "bulan");
});

test("tanggal penjualan tetap saat status maju, dan hilang saat kembali belum dibayar", () => {
  assert.equal(tanggalJual("dibayar", null, "B"), "B");
  assert.equal(tanggalJual("selesai", "A", "B"), "A");
  assert.equal(tanggalJual("dihubungi", "A", "B"), null);
  assert.equal(tanggalJual("batal", "A", "B"), "A");
});

test("skala grafik bulat dan menutupi nilai terbesar", () => {
  assert.deepEqual(skala(0), [0]);
  for (const n of [1, 65000, 390000, 1234567, 98000000]) assert.ok(skala(n).at(-1)! >= n && skala(n).length <= 6);
});

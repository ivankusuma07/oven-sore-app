import path from "node:path";
import type { Payload } from "payload";
import { TEMPLATE, TEMPLATE_ITEM } from "../collections/pengaturan";
import { hariIni, tambahHari } from "../lib/tanggal";

const FOTO = path.join(process.cwd(), "src/seed/foto");

const ALT = [
  "Pastry, cokelat, dan rolling pin di meja dapur", "Etalase berisi pastry dan kue", "Nastar dan kastengel dalam toples",
  "Toples kaca berisi cookies cokelat marshmallow", "Box berisi cookies cokelat dan chocolate chip", "Tumpukan empat cookies",
  "Brownies original dengan taburan gula halus", "Brownies dengan glaze putih", "Brownies dengan topping kacang dan lelehan cokelat",
  "Kue bolu krim dengan raspberry segar", "Kue cokelat dengan meringue dan blueberry", "Kue ulang tahun biru muda dengan krim merah muda",
];

type P = { nama: string; kat: number; foto: number[]; satuan: string; siap: number; min?: number; berat: number; ket: string; v: [string, number, number | null, number?][]; custom?: boolean; atribut?: { nama: string; isi: string; dipilihPembeli: boolean }[]; sameday?: boolean };
const PRODUK: P[] = [
  { nama: "Kue Kering", kat: 1, foto: [3], satuan: "toples", siap: 0, berat: 500, ket: "Nastar berisi selai nanas atau kastengel dengan taburan keju.", v: [["Nastar", 85000, 12], ["Kastengel", 85000, 0]] },
  { nama: "Cookies Campur", kat: 0, foto: [5, 6], satuan: "box", siap: 0, berat: 500, ket: "Cokelat, chocolate chip, dan butter cookies dalam satu box.", v: [["Isi 6", 50000, 14], ["Isi 12", 95000, 9]] },
  { nama: "Cookies Toples", kat: 0, foto: [4], satuan: "toples", siap: 0, berat: 600, ket: "Cookies cokelat dengan marshmallow, dikemas dalam toples kaca.", v: [["Isi 15", 75000, 3]] },
  { nama: "Brownies", kat: 2, foto: [7, 8, 9], satuan: "loyang", siap: 1, berat: 800, ket: "Brownies panggang yang padat dan lembap, sudah dipotong.", v: [["Original", 65000, null, 7], ["Glaze", 75000, null, 8], ["Topping", 85000, null, 9]] },
  { nama: "Kue Raspberry", kat: 3, foto: [10], satuan: "loyang", siap: 2, berat: 1500, sameday: true, ket: "Bolu vanila, krim segar, dan raspberry utuh di atasnya.", v: [["16 cm", 220000, null], ["20 cm", 290000, null]] },
  { nama: "Kue Cokelat", kat: 3, foto: [11], satuan: "loyang", siap: 2, berat: 1500, sameday: true, ket: "Bolu cokelat dengan lelehan cokelat dan meringue.", v: [["16 cm", 250000, null], ["20 cm", 320000, null]] },
  { nama: "Kue Ulang Tahun Custom", kat: 3, foto: [12], satuan: "loyang", siap: 3, berat: 1500, sameday: true, custom: true, ket: "Pilih ukuran dan rasa, lalu tulis ucapan yang kamu mau.", v: [["16 cm", 280000, null], ["20 cm", 350000, null]], atribut: [{ nama: "Rasa", isi: "Cokelat, Vanila, Red velvet", dipilihPembeli: true }] },
];

export async function hapusContoh(p: Payload) {
  for (const collection of ["permintaan-order", "varian", "produk", "kategori", "halaman", "media", "riwayat-pembayaran"] as const)
    await p.delete({ collection, where: { id: { exists: true } } });
}

export async function isiContoh(p: Payload) {
  const f: number[] = [0];
  for (let i = 1; i <= 12; i++)
    f.push((await p.create({ collection: "media", data: { alt: ALT[i - 1] }, filePath: path.join(FOTO, `${String(i).padStart(2, "0")}.jpg`) })).id);

  const kat: number[] = [];
  for (const [i, [nama, foto, deskripsi]] of ([
    ["Cookies", 6, "Renyah di pinggir, lembut di tengah. Siap kirim hari ini."],
    ["Kue kering", 3, "Nastar dan kastengel dalam toples, untuk di rumah atau hantaran."],
    ["Brownies", 8, "Dipanggang sehari sebelum kamu ambil."],
    ["Kue tart", 10, "Kue krim dan kue ulang tahun, dibuat setelah kamu pesan."],
  ] as const).entries())
    kat.push((await p.create({ collection: "kategori", data: { nama, foto: f[foto], deskripsi, urutan: i } })).id);

  const varian: Record<string, number> = {}, idProduk: Record<string, number> = {};
  for (const x of PRODUK) {
    const d = await p.create({
      collection: "produk",
      data: {
        nama: x.nama, kategori: kat[x.kat], foto: x.foto.map((n) => f[n]), deskripsi: x.ket, satuan: x.satuan, minimumOrder: x.min ?? 1,
        waktuPersiapan: x.siap, beratKirim: x.berat, layananKirim: x.sameday ? "sameday" : "semua", custom: x.custom, atribut: x.atribut,
        labelCatatan: x.custom ? "Tulisan di kue" : undefined,
      },
    });
    idProduk[x.nama] = d.id;
    for (const [i, [nama, harga, stok, foto]] of x.v.entries())
      varian[`${x.nama}/${nama}`] = (await p.create({ collection: "varian", data: { produk: d.id, nama, harga, stok, urutan: i, foto: foto ? f[foto] : undefined } })).id;
  }

  const langkah = [
    { judul: "Pilih kue", isi: "Tentukan varian dan jumlahnya. Perkiraan harga langsung terlihat." },
    { judul: "Isi data dan tanggal", isi: "Tulis nama, nomor WhatsApp, lalu pilih diambil atau diantar." },
    { judul: "Kirim lewat WhatsApp", isi: "Pesannya sudah terisi. Kamu tinggal menekan kirim." },
    { judul: "Tunggu konfirmasi", isi: "Kami cek stok dan ongkir, lalu mengirim info pembayaran." },
  ];
  const lokasi = { jenis: "lokasi" as const, judul: "Lokasi dan jam buka", isi: "Pesanan bisa diambil di toko atau diantar." };
  await p.updateGlobal({
    slug: "tampilan",
    data: {
      seksi: [
        { jenis: "hero", judul: "Kue rumahan, dipanggang sesuai pesanan", isi: "Cookies dan kue kering siap kirim hari ini. Brownies dan kue tart dibuat setelah kamu pesan.", foto: [f[5], f[10], f[1], f[11]] },
        { jenis: "kategori", judul: "Mau kue apa?" },
        { jenis: "siap", judul: "Siap kirim hari ini", isi: "Sudah matang dan dikemas. Pesan sekarang, ambil atau kirim hari ini." },
        { jenis: "custom", judul: "Kue ulang tahun dengan tulisanmu", isi: "Pilih ukuran dan rasa, lalu tulis ucapannya. Pesan paling lambat tiga hari sebelumnya.", foto: [f[12]], produk: [idProduk["Kue Ulang Tahun Custom"]] },
        { jenis: "cara", judul: "Cara pesan", butir: langkah },
        lokasi,
        { jenis: "tentang", judul: "Dari dapur kami", isi: "Oven Sore adalah dapur kue rumahan. Setiap kue dipanggang dalam jumlah kecil, sesuai pesanan yang masuk.", foto: [f[2]], tampil: false },
      ],
      menuHeader: [
        { label: "Semua kue", tujuan: "/katalog" }, { label: "Kue custom", tujuan: "/produk/kue-ulang-tahun-custom" },
        { label: "Cara pesan", tujuan: "/cara-order" }, { label: "Lokasi", tujuan: "/#lokasi" }, { label: "Tentang", tujuan: "/tentang", tampil: false },
      ],
      menuFooter: [{ label: "Semua kue", tujuan: "/katalog" }, { label: "Cara pesan", tujuan: "/cara-order" }, { label: "Tentang kami", tujuan: "/tentang" }],
    },
  });
  await p.create({ collection: "halaman", data: { judul: "Tentang kami", slug: "tentang", status: "terbit", deskripsi: "Cerita singkat tentang dapur Oven Sore.", seksi: [{ jenis: "tentang", judul: "Dari dapur kami", isi: "Oven Sore adalah dapur kue rumahan. Setiap kue dipanggang dalam jumlah kecil, sesuai pesanan yang masuk.", foto: [f[2]] }, { jenis: "galeri", judul: "Yang keluar dari oven", foto: [f[6], f[9], f[3], f[11]] }, lokasi] } });
  await p.create({ collection: "halaman", data: { judul: "Cara pesan", slug: "cara-order", status: "terbit", deskripsi: "Cara memesan kue di Oven Sore lewat WhatsApp.", seksi: [{ jenis: "cara", judul: "Cara pesan", butir: langkah }, { jenis: "faq", judul: "Yang sering ditanyakan", butir: [
    { judul: "Berapa hari sebelumnya harus pesan?", isi: "Cookies dan kue kering siap kirim hari ini. Brownies perlu satu hari, kue tart dua hari, dan kue custom tiga hari." },
    { judul: "Kapan saya membayar?", isi: "Setelah admin mengonfirmasi stok dan ongkir. Pesanan pre-order cukup membayar DP dulu." },
    { judul: "Apakah total di website sudah final?", isi: "Belum. Itu estimasi, dan total akhirnya dikonfirmasi admin lewat WhatsApp." }] }, { jenis: "ajakan", judul: "Masih ada yang mau ditanyakan?", isi: "Kirim pesan ke kami lewat WhatsApp." }] } });

  await p.updateGlobal({ slug: "toko", data: {
    nama: "Oven Sore", judulBagikan: "Oven Sore, kue rumahan sesuai pesanan", deskripsi: "Cookies, kue kering, brownies, dan kue tart. Pilih kue, lalu pesan lewat WhatsApp.", fotoBagikan: f[5],
    warnaUtama: "#e2a964", warnaAksen: "#8f2438", alamat: "Jl. Contoh No. 1, Coblong, Kota Bandung", linkPeta: "",
    jamBuka: [{ hari: "Senin sampai Jumat", jam: "09.00 sampai 18.00" }, { hari: "Sabtu", jam: "09.00 sampai 20.00" }, { hari: "Minggu", jam: "Tutup" }], mediaSosial: [],
  } });
  await p.updateGlobal({ slug: "template-wa", data: { nomor: "", item: TEMPLATE_ITEM, ...TEMPLATE } });
  await p.updateGlobal({ slug: "pembayaran", data: { rekening: [{ bank: "[NAMA BANK]", nomor: "[NOMOR REKENING]", atasNama: "[NAMA PEMILIK]" }], qrisAktif: true, qris: null, dpAktif: true, dpPersen: 50, batasJam: 24 } });
  await p.updateGlobal({ slug: "pengiriman", data: { ongkir: true, lacak: true, api: true, asal: "Coblong, Kota Bandung", kurir: ["sicepat-reg", "jne-reg", "anteraja-sameday", "paxel-sameday"] } });

  type O = [string, string, number, number, string, string, number, string, number, [string, string, number, string?][]];
  // nama, wa, jam lalu, hari ke, kecamatan, alamat, ongkir, status, dibayar, item
  const alamat = (n: number) => `Jl. Contoh No. ${n}, RT 01/RW 02`;
  const pesanan: O[] = [
    ["Nia", "6281234567896", 50, -1, "", "", 0, "batal", 0, [["Cookies Campur", "Isi 6", 1]]],
    ["Maya", "6281234567895", 45, 0, "", "", 0, "selesai", 250000, [["Kue Cokelat", "16 cm", 1]]],
    ["Yoga", "6281234567894", 26, 0, "Cimahi Tengah, Kota Cimahi", alamat(8), 11000, "dikirim", 311000, [["Cookies Toples", "Isi 15", 4]]],
    ["Dewi", "6281234567893", 22, 2, "", "", 0, "dibayar", 145000, [["Kue Raspberry", "20 cm", 1]]],
    ["Sari", "6281234567892", 17, 2, "Lengkong, Kota Bandung", alamat(40), 10000, "dihubungi", 0, [["Brownies", "Topping", 2]]],
    ["Bagas", "6281234567891", 2, 1, "", "", 0, "baru", 0, [["Kue Kering", "Nastar", 3]]],
    ["Rina", "6281234567890", 1, 3, "Coblong, Kota Bandung", "Jl. Contoh No. 12, RT 03/RW 05, dekat taman", 22000, "baru", 0, [["Cookies Campur", "Isi 12", 2], ["Kue Ulang Tahun Custom", "20 cm", 1, 'tulisan "Selamat ulang tahun, Dimas"']]],
  ];
  await isiRiwayat(p, varian);

  const KURIR: Record<number, string> = { 10000: "SiCepat Regular", 11000: "JNE REG", 22000: "AnterAja Same Day" };
  for (const [i, [nama, nomorWhatsapp, jam, hari, kecamatan, almt, ongkir, status, dibayar, isi]] of pesanan.entries()) {
    const item = isi.map(([n, v, jumlah, catatan]) => {
      const x = PRODUK.find((q) => q.nama === n)!;
      const q = x.v.find((y) => y[0] === v)!;
      const diambil = ["dibayar", "dikirim", "selesai"].includes(status) && q[2] !== null ? jumlah : 0;
      return { varianId: varian[`${n}/${v}`], slug: n.toLowerCase().replaceAll(" ", "-"), nama: n, varian: x.custom ? `${v}, Cokelat` : v, catatan, satuan: x.satuan, harga: q[1], jumlah, preorder: x.siap > 0, stokDiambil: diambil };
    });
    await p.create({ collection: "permintaan-order", data: {
      nomor: `OS-${String(136 + i).padStart(4, "0")}`, kunci: `contoh-${i}`, nama, nomorWhatsapp, tanggal: tambahHari(hariIni(), hari),
      pengiriman: kecamatan ? "antar" : "ambil", kecamatan, alamat: almt, item, ongkir, kurir: KURIR[ongkir], estimasiTotal: item.reduce((t, x) => t + x.harga * x.jumlah, ongkir),
      jumlahDibayar: dibayar, status: status as "baru", ...(dibayar && { dibayarPada: lalu(jam - 1), kas: [{ tanggal: lalu(jam - 1), jumlah: dibayar }] }), nomorResi: status === "dikirim" ? "CONTOH-0138" : undefined,
      createdAt: lalu(jam),
    } });
  }
}

const lalu = (jam: number) => new Date(Date.now() - jam * 3600e3).toISOString();

/** Pesanan selesai selama dua bulan terakhir, supaya menu Laporan di demo berisi. Angkanya tetap, bukan acak. */
async function isiRiwayat(p: Payload, varian: Record<string, number>) {
  const NAMA = ["Ayu", "Budi", "Citra", "Dimas", "Eka", "Fajar", "Gita", "Hendra", "Intan", "Joko"];
  const BELI: [string, string][] = [["Cookies Campur", "Isi 12"], ["Brownies", "Original"], ["Kue Kering", "Nastar"], ["Cookies Campur", "Isi 6"], ["Kue Cokelat", "16 cm"], ["Brownies", "Topping"], ["Cookies Toples", "Isi 15"], ["Kue Raspberry", "16 cm"], ["Cookies Campur", "Isi 12"], ["Kue Kering", "Kastengel"]];
  const N = 40;
  for (let i = 0; i < N; i++) {
    const hari = Math.round(((N - i) * 58) / N) + 2, antar = i % 3 === 0, ongkir = antar ? 10000 : 0;
    const item = [BELI[(i * 7) % 10], ...(i % 4 === 1 ? [BELI[(i * 3 + 2) % 10]] : [])].map(([n, v], j) => {
      const x = PRODUK.find((q) => q.nama === n)!, q = x.v.find((y) => y[0] === v)!;
      return { varianId: varian[`${n}/${v}`], slug: n.toLowerCase().replaceAll(" ", "-"), nama: n, varian: v, satuan: x.satuan, harga: q[1], jumlah: ((i * 5 + j) % 3) + 1, preorder: x.siap > 0, stokDiambil: 0 };
    });
    const total = item.reduce((t, x) => t + x.harga * x.jumlah, ongkir), bayar = lalu(hari * 24 - 3);
    await p.create({ collection: "permintaan-order", data: {
      nomor: `OS-${String(96 + i).padStart(4, "0")}`, kunci: `riwayat-${i}`, nama: NAMA[(i * 3) % 10], nomorWhatsapp: `62812000000${String(i).padStart(2, "0")}`, tanggal: tambahHari(hariIni(), 1 - hari),
      pengiriman: antar ? "antar" : "ambil", kecamatan: antar ? "Lengkong, Kota Bandung" : "", alamat: antar ? `Jl. Contoh No. ${i + 1}` : "", item, ongkir, kurir: antar ? "SiCepat Regular" : undefined,
      estimasiTotal: total, jumlahDibayar: total, status: "selesai", dibayarPada: bayar, kas: [{ tanggal: bayar, jumlah: total }], createdAt: lalu(hari * 24),
    } });
  }
}

"use server";
import { createHmac } from "node:crypto";
import { sql } from "@payloadcms/db-postgres";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { generateExpiredPayloadCookie, generatePayloadCookie, ValidationError } from "payload";
import { pemilikAsli } from "@/collections/akses";
import { STATUS } from "@/collections/data";
import { TEMPLATE } from "@/collections/pengaturan";
import type { Tampilan } from "@/payload-types";
import { MODE_DEMO } from "./demo";
import { KURIR } from "./kurir";
import { cms, wajibMasuk } from "./payload";
import { nomorWa, waValid } from "./pesan";
import { GagalSopan, samakanStok, transaksi } from "./stok";

export type Hasil = { ok: true; id?: number } | { ok: false; pesan: string };

async function coba(kerja: () => Promise<number | void>): Promise<Hasil> {
  try {
    const id = await kerja();
    return { ok: true, id: id ?? undefined };
  } catch (e) {
    if (e instanceof GagalSopan) return { ok: false, pesan: e.message };
    if (e instanceof ValidationError) return { ok: false, pesan: e.data.errors.map((x) => `${x.path}: ${x.message}`).join(" ") };
    if ((e as { isPublic?: boolean }).isPublic) return { ok: false, pesan: (e as Error).message };
    if ((e as { status?: number }).status === 403) return { ok: false, pesan: "Akunmu tidak punya izin untuk mengubah ini." };
    (await cms()).logger.error(e);
    return { ok: false, pesan: "Belum tersimpan karena ada gangguan. Coba lagi." };
  }
}

async function pasangCookie(token: string) {
  const p = await cms();
  const auth = p.collections.pengguna.config.auth;
  const c = generatePayloadCookie({ collectionAuthConfig: auth, cookiePrefix: p.config.cookiePrefix, token, returnCookieAsObject: true });
  (await cookies()).set(c.name, c.value ?? "", {
    httpOnly: true, sameSite: "lax", path: "/", secure: process.env.SITE_URL?.startsWith("https") ?? false,
    expires: c.expires ? new Date(c.expires) : undefined,
  });
}

export async function masukAdmin(_: string, form: FormData): Promise<string> {
  try {
    const p = await cms();
    const { token } = await p.login({ collection: "pengguna", data: { email: String(form.get("email")), password: String(form.get("sandi")) } });
    if (!token) return "Belum bisa masuk. Coba lagi.";
    await pasangCookie(token);
  } catch {
    return "Email atau kata sandi salah, atau akun terkunci sementara.";
  }
  redirect("/admin/pesanan");
}

// Sesi login disimpan di baris pengguna yang sama. Tanpa antrean, dua pengunjung yang masuk
// bersamaan bisa saling menimpa sesi, lalu salah satunya langsung keluar.
let antreanDemo: Promise<unknown> = Promise.resolve();

export async function masukDemo() {
  if (!MODE_DEMO) return;
  const giliran = antreanDemo.then(tokenDemo, tokenDemo);
  antreanDemo = giliran.catch(() => {});
  const token = await giliran;
  if (token) await pasangCookie(token);
  redirect("/admin/pesanan");
}

async function tokenDemo() {
  const p = await cms();
  const email = "demo@example.com";
  const password = createHmac("sha256", p.secret).update("akun-demo").digest("hex");
  const ada = await p.count({ collection: "pengguna", where: { email: { equals: email } } });
  if (!ada.totalDocs) await p.create({ collection: "pengguna", data: { nama: "Admin demo", email, password, peran: "pemilik", demo: true } });
  return (await p.login({ collection: "pengguna", data: { email, password } })).token;
}

export async function keluar() {
  const p = await cms();
  const c = generateExpiredPayloadCookie({ collectionAuthConfig: p.collections.pengguna.config.auth, cookiePrefix: p.config.cookiePrefix, returnCookieAsObject: true });
  (await cookies()).delete(c.name);
  redirect("/admin/masuk");
}

const bulat = (x: unknown, nama: string, min = 0) => {
  const n = Number(x);
  if (!Number.isInteger(n) || n < min || n > 1e9) throw new GagalSopan(`${nama} harus angka${min ? ` minimal ${min}` : ""}.`);
  return n;
};

// Pesanan

export type UbahPesanan = {
  status: string; jumlah: { id: string; n: number }[]; ongkir: number; dibayar: number; catatan: string; resi: string; versi: string;
};

export async function simpanPesanan(id: number, d: UbahPesanan): Promise<Hasil> {
  await wajibMasuk();
  return coba(async () => {
    const status = STATUS.find((s) => s === d.status);
    if (!status) throw new GagalSopan("Status tidak dikenal.");
    const p = await cms();
    await transaksi(p, async (db, req) => {
      await db.execute(sql`SELECT id FROM permintaan_order WHERE id = ${id} FOR UPDATE`);
      const o = await p.findByID({ collection: "permintaan-order", id, req });
      if (o.updatedAt !== d.versi) throw new GagalSopan("Pesanan ini baru saja diubah orang lain. Muat ulang halaman, lalu ubah lagi.");
      const awal = o.item.map((i) => ({
        ...i, jumlah: bulat(d.jumlah.find((x) => x.id === i.id)?.n ?? i.jumlah, "Jumlah"), stokDiambil: i.stokDiambil ?? 0,
      }));
      if (awal.every((i) => i.jumlah === 0)) throw new GagalSopan("Semua jumlah 0. Kalau pesanannya batal, ubah statusnya ke Batal.");
      const item = await samakanStok(db, status, awal);
      const ongkir = bulat(d.ongkir, "Ongkir");
      await p.update({
        collection: "permintaan-order", id, req,
        data: {
          status, item, ongkir, jumlahDibayar: bulat(d.dibayar, "Sudah dibayar"),
          catatanAdmin: String(d.catatan).slice(0, 2000), nomorResi: String(d.resi).trim().toUpperCase().slice(0, 60) || null,
          estimasiTotal: item.reduce((t, i) => t + i.harga * i.jumlah, ongkir),
        },
      });
    });
  });
}

// Produk

export type IsiProduk = {
  id?: number; nama: string; deskripsi: string; kategori: number; satuan: string; min: string; siap: string; berat: string;
  layanan: string; custom: boolean; foto: number[];
  atribut: { nama: string; isi: string; dipilihPembeli: boolean }[];
  varian: { id?: number; nama: string; harga: string; stok: string; stokAwal?: string }[];
};

export async function simpanProduk(d: IsiProduk): Promise<Hasil> {
  const user = await wajibMasuk();
  return coba(async () => {
    if (!d.nama.trim()) throw new GagalSopan("Isi nama produk.");
    if (!d.satuan.trim()) throw new GagalSopan("Isi satuan jual, misalnya box atau toples.");
    if (!d.varian.length) throw new GagalSopan("Tambahkan minimal satu varian dengan harganya.");
    const varian = d.varian.map((v) => {
      if (!v.nama.trim()) throw new GagalSopan("Isi nama setiap varian.");
      if (!String(v.harga).trim()) throw new GagalSopan(`Isi harga varian ${v.nama}.`);
      return { ...v, harga: bulat(v.harga, `Harga ${v.nama}`), stokBaru: v.stok.trim() === "" ? null : bulat(v.stok, `Stok ${v.nama}`) };
    });
    const p = await cms();
    return transaksi(p, async (_, req) => {
      const akses = { user, overrideAccess: false as const, req };
      const data = {
        nama: d.nama.trim(), deskripsi: d.deskripsi, kategori: d.kategori, satuan: d.satuan.trim(), minimumOrder: bulat(d.min, "Minimum order", 1),
        waktuPersiapan: bulat(d.siap, "Waktu membuat"), beratKirim: d.berat.trim() ? bulat(d.berat, "Berat kirim") : null,
        layananKirim: d.layanan === "sameday" ? ("sameday" as const) : ("semua" as const), custom: d.custom, foto: d.foto,
        atribut: d.atribut.filter((a) => a.nama.trim() && a.isi.trim()),
      };
      let slug: string | undefined;
      if (!d.id) {
        const { slugkan } = await import("@/collections/data");
        const dasar = slugkan(data.nama) || "produk";
        slug = dasar;
        for (let n = 2; (await p.count({ collection: "produk", where: { slug: { equals: slug } }, req })).totalDocs; n++) slug = `${dasar}-${n}`;
      }
      const produk = d.id
        ? await p.update({ collection: "produk", id: d.id, data, ...akses })
        : await p.create({ collection: "produk", data: { ...data, slug }, ...akses });
      const lama = await p.find({ collection: "varian", where: { produk: { equals: produk.id } }, pagination: false, depth: 0, ...akses });
      const milik = new Set(lama.docs.map((x) => x.id));
      for (const [urutan, v] of varian.entries()) {
        const isi = { nama: v.nama.trim(), harga: v.harga, urutan };
        if (v.id && milik.delete(v.id)) {
          // Stok hanya ditulis jika diubah di formulir, supaya penjualan yang masuk sementara ini tidak hilang.
          const stok = v.stok === v.stokAwal ? {} : { stok: v.stokBaru };
          await p.update({ collection: "varian", id: v.id, data: { ...isi, ...stok }, ...akses });
        } else await p.create({ collection: "varian", data: { ...isi, stok: v.stokBaru, produk: produk.id }, ...akses });
      }
      for (const id of milik) await p.delete({ collection: "varian", id, ...akses });
      return produk.id;
    });
  });
}

export async function ubahProduk(id: number, d: { habis?: boolean; tampil?: boolean }): Promise<Hasil> {
  const user = await wajibMasuk();
  return coba(async () => {
    const data = { ...(typeof d.habis === "boolean" && { habis: d.habis }), ...(typeof d.tampil === "boolean" && { tampil: d.tampil }) };
    await (await cms()).update({ collection: "produk", id, data, user, overrideAccess: false });
  });
}

export async function hapusProduk(id: number): Promise<Hasil> {
  const user = await wajibMasuk();
  return coba(async () => {
    const p = await cms();
    await transaksi(p, async (_, req) => {
      await p.delete({ collection: "varian", where: { produk: { equals: id } }, user, overrideAccess: false, req });
      await p.delete({ collection: "produk", id, user, overrideAccess: false, req });
    });
  });
}

export async function unggahFoto(form: FormData): Promise<{ ok: true; foto: { id: number; url: string }[] } | { ok: false; pesan: string }> {
  const user = await wajibMasuk();
  const foto: { id: number; url: string }[] = [];
  const h = await coba(async () => {
    const p = await cms();
    const berkas = form.getAll("foto").filter((x): x is File => x instanceof File && x.size > 0).slice(0, 6);
    for (const f of berkas) {
      const m = await p.create({
        collection: "media", user, overrideAccess: false, data: { alt: String(form.get("alt") || "Foto produk").slice(0, 120) },
        file: { data: Buffer.from(await f.arrayBuffer()), mimetype: f.type, name: f.name, size: f.size },
      });
      foto.push({ id: m.id, url: m.sizes?.sedang?.url || m.url || "" });
    }
  });
  return h.ok ? { ok: true, foto } : h;
}

// Pengaturan

export async function simpanTampilan(d: Pick<Tampilan, "seksi" | "menuHeader">): Promise<Hasil> {
  const user = await wajibMasuk();
  return coba(async () => {
    const p = await cms();
    const kini = await p.findGlobal({ slug: "tampilan", depth: 0 });
    // Foto dan butir tidak diubah dari layar ini, jadi diambil dari data yang tersimpan.
    const seksi = (d.seksi ?? []).map((s) => {
      const lama = (kini.seksi ?? []).find((x) => x.id === s.id);
      return { ...lama, jenis: s.jenis, judul: s.judul, isi: s.isi, tampil: s.tampil };
    });
    const menuHeader = (d.menuHeader ?? []).map((m) => {
      if (!m.label.trim() || !/^(\/|https:\/\/)/.test(m.tujuan)) throw new GagalSopan("Setiap menu perlu nama dan tujuan yang diawali / atau https://");
      return { label: m.label.trim(), tujuan: m.tujuan.trim(), tampil: m.tampil };
    });
    await p.updateGlobal({ slug: "tampilan", data: { seksi, menuHeader }, user, overrideAccess: false });
  });
}

export async function simpanTemplate(d: Record<string, string>): Promise<Hasil> {
  const user = await wajibMasuk();
  return coba(async () => {
    const data: Record<string, string> = {};
    for (const k of [...Object.keys(TEMPLATE), "item"]) if (typeof d[k] === "string") {
      if (!d[k].trim()) throw new GagalSopan("Isi pesan tidak boleh kosong.");
      data[k] = d[k].slice(0, 3000);
    }
    if (pemilikAsli(user) && typeof d.nomor === "string") {
      if (d.nomor.trim() && !waValid(d.nomor)) throw new GagalSopan("Nomor WhatsApp belum benar. Contoh: 0812-3456-7890.");
      data.nomor = d.nomor.trim() ? nomorWa(d.nomor) : "";
    }
    await (await cms()).updateGlobal({ slug: "template-wa", data, user, overrideAccess: false });
  });
}

export type IsiPembayaran = {
  rekening: { bank: string; nomor: string; atasNama: string }[]; qrisAktif: boolean; qris: number | null; dpAktif: boolean; dpPersen: string; batasJam: string;
};

export async function simpanPembayaran(d: IsiPembayaran): Promise<Hasil> {
  const user = await wajibMasuk();
  return coba(async () => {
    const p = await cms();
    const dpPersen = bulat(d.dpPersen, "Besar DP", 1);
    if (dpPersen > 99) throw new GagalSopan("Besar DP paling banyak 99%. Matikan DP jika pesanan dibayar penuh.");
    const aturan = { dpAktif: d.dpAktif, dpPersen, batasJam: bulat(d.batasJam, "Batas waktu bayar", 1) };
    if (user.demo) {
      // Demo hanya boleh mencoba aturan DP. Rekening dan QRIS dikunci di sini, bukan hanya di layar.
      await p.updateGlobal({ slug: "pembayaran", data: aturan });
      return;
    }
    const rekening = d.rekening.map(({ bank, nomor, atasNama }) => ({ bank: bank.trim(), nomor: nomor.trim(), atasNama: atasNama.trim() }));
    if (rekening.some((r) => !r.bank || !r.nomor || !r.atasNama)) throw new GagalSopan("Lengkapi bank, nomor rekening, dan atas nama.");
    const lama = await p.findGlobal({ slug: "pembayaran", depth: 0 });
    await transaksi(p, async (_, req) => {
      await p.updateGlobal({ slug: "pembayaran", data: { ...aturan, rekening, qrisAktif: d.qrisAktif, qris: d.qris }, user, overrideAccess: false, req });
      const tulis = (l: typeof rekening) => l.map((r) => `${r.bank} ${r.nomor} a.n. ${r.atasNama}`).join("; ") || "kosong";
      const a = `${tulis((lama.rekening ?? []) as typeof rekening)} | QRIS #${lama.qris ?? "-"} ${lama.qrisAktif ? "aktif" : "mati"}`;
      const b = `${tulis(rekening)} | QRIS #${d.qris ?? "-"} ${d.qrisAktif ? "aktif" : "mati"}`;
      if (a !== b) await p.create({ collection: "riwayat-pembayaran", data: { oleh: user.email, ringkasan: `Dari: ${a}\nMenjadi: ${b}` }, req });
    });
  });
}

export async function simpanPengiriman(d: { ongkir: boolean; lacak: boolean; api: boolean; asal: string; kurir: string[] }): Promise<Hasil> {
  const user = await wajibMasuk();
  return coba(async () => {
    const kurir = KURIR.map((k) => k.id as string).filter((k) => d.kurir.includes(k));
    await (await cms()).updateGlobal({
      slug: "pengiriman", user, overrideAccess: false,
      data: { ongkir: !!d.ongkir, lacak: !!d.lacak, api: !!d.api, asal: String(d.asal).slice(0, 120), kurir },
    });
  });
}

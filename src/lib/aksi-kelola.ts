"use server";
import { pemilikAsli } from "@/collections/akses";
import { slugkan } from "@/collections/data";
import type { Tampilan } from "@/payload-types";
import { coba, type Hasil } from "./coba";
import { BAGIAN_SEKSI, JENIS_SEKSI, type MenuIsi, type SeksiIsi, YOUTUBE } from "./jenis-seksi";
import { cms, wajibMasuk } from "./payload";
import { GagalSopan, transaksi } from "./stok";

const teks = (x: unknown, maks = 200) => String(x ?? "").trim().slice(0, maks);
const angka = (l: unknown, maks = 24) => (Array.isArray(l) ? l.map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, maks) : []);
const linkAman = (x: unknown, nama: string) => {
  const s = teks(x, 500);
  if (s && !/^https?:\/\/[^\s]+$/i.test(s)) throw new GagalSopan(`${nama} harus diawali https://`);
  return s;
};

function rapikanSeksi(l: SeksiIsi[]): NonNullable<Tampilan["seksi"]> {
  return l.slice(0, 40).map((s) => {
    const jenis = JENIS_SEKSI.find(([v]) => v === s.jenis);
    if (!jenis) throw new GagalSopan("Jenis section tidak dikenal.");
    const b = BAGIAN_SEKSI[jenis[0]] ?? {};
    const video = b.video ? teks(s.video, 300) : "";
    if (video && !YOUTUBE.test(video)) throw new GagalSopan(`Video di section ${jenis[1]} harus link YouTube.`);
    const butir = b.butir ? s.butir.map((x) => ({ judul: teks(x.judul), isi: teks(x.isi, 2000) })).filter((x) => x.judul || x.isi) : [];
    if (butir.some((x) => !x.judul)) throw new GagalSopan(`Lengkapi "${b.butir!.judul}" di section ${jenis[1]}.`);
    return {
      jenis: jenis[0], judul: teks(s.judul), isi: teks(s.isi, 3000), tampil: !!s.tampil, video, butir,
      foto: b.foto ? angka(s.foto.map((f) => f.id), b.foto === "satu" ? 1 : 24) : [],
      produk: b.produk ? angka(s.produk, b.produk === "satu" ? 1 : 24) : [],
    };
  });
}

const rapikanMenu = (l: MenuIsi[]) => l.slice(0, 20).map((m) => {
  const label = teks(m.label, 60), tujuan = teks(m.tujuan, 300);
  if (!label || !/^(\/(?!\/)|https:\/\/)/.test(tujuan)) throw new GagalSopan("Setiap menu perlu nama dan tujuan yang diawali / atau https://");
  return { label, tujuan, tampil: !!m.tampil };
});

export async function simpanTampilan(d: { seksi: SeksiIsi[]; menuHeader: MenuIsi[]; menuFooter: MenuIsi[] }): Promise<Hasil> {
  const user = await wajibMasuk();
  return coba(async () => {
    const data = { seksi: rapikanSeksi(d.seksi), menuHeader: rapikanMenu(d.menuHeader), menuFooter: rapikanMenu(d.menuFooter) };
    await (await cms()).updateGlobal({ slug: "tampilan", data, user, overrideAccess: false });
  });
}

// Kategori

export type IsiKategori = { id?: number; nama: string; deskripsi: string; tampil: boolean; foto: number | null };

export async function simpanKategori(daftar: IsiKategori[], hapus: number[]): Promise<Hasil> {
  const user = await wajibMasuk();
  return coba(async () => {
    if (daftar.some((k) => !teks(k.nama))) throw new GagalSopan("Isi nama setiap kategori.");
    const nama = daftar.map((k) => teks(k.nama).toLowerCase());
    if (new Set(nama).size < nama.length) throw new GagalSopan("Ada dua kategori dengan nama yang sama.");
    const p = await cms();
    await transaksi(p, async (_, req) => {
      const akses = { user, overrideAccess: false as const, req };
      for (const id of angka(hapus, 200)) {
        const { totalDocs } = await p.count({ collection: "produk", where: { kategori: { equals: id } }, req });
        if (totalDocs) throw new GagalSopan(`Kategori yang dihapus masih berisi ${totalDocs} produk. Pindahkan dulu produknya.`);
        await p.delete({ collection: "kategori", where: { id: { equals: id } }, ...akses });
      }
      for (const [urutan, k] of daftar.entries()) {
        const data = { nama: teks(k.nama), deskripsi: teks(k.deskripsi, 1000), tampil: !!k.tampil, foto: k.foto || null, urutan };
        if (k.id) { await p.update({ collection: "kategori", id: k.id, data, ...akses }); continue; }
        const dasar = slugkan(data.nama) || "kategori";
        let slug = dasar;
        for (let n = 2; (await p.count({ collection: "kategori", where: { slug: { equals: slug } }, req })).totalDocs; n++) slug = `${dasar}-${n}`;
        await p.create({ collection: "kategori", data: { ...data, slug }, ...akses });
      }
    });
  });
}

// Halaman

const DIPAKAI = ["admin", "api", "cms", "katalog", "kategori", "keranjang", "lacak", "produk", "qris"];
export type IsiHalaman = { id?: number; judul: string; slug: string; deskripsi: string; terbit: boolean; seksi: SeksiIsi[] };

export async function simpanHalaman(d: IsiHalaman): Promise<Hasil> {
  const user = await wajibMasuk();
  return coba(async () => {
    const judul = teks(d.judul), slug = slugkan(teks(d.slug) || judul);
    if (!judul) throw new GagalSopan("Isi judul halaman.");
    if (!slug) throw new GagalSopan("Isi alamat halaman dengan huruf atau angka.");
    if (DIPAKAI.includes(slug)) throw new GagalSopan(`Alamat /${slug} sudah dipakai website. Pilih alamat lain.`);
    const p = await cms();
    const bentrok = await p.count({ collection: "halaman", where: { and: [{ slug: { equals: slug } }, ...(d.id ? [{ id: { not_equals: d.id } }] : [])] } });
    if (bentrok.totalDocs) throw new GagalSopan(`Alamat /${slug} sudah dipakai halaman lain.`);
    const data = { judul, slug, deskripsi: teks(d.deskripsi, 500), status: d.terbit ? ("terbit" as const) : ("draf" as const), seksi: rapikanSeksi(d.seksi) };
    const h = d.id
      ? await p.update({ collection: "halaman", id: d.id, data, user, overrideAccess: false })
      : await p.create({ collection: "halaman", data, user, overrideAccess: false });
    return h.id;
  });
}

export async function hapusHalaman(id: number): Promise<Hasil> {
  const user = await wajibMasuk();
  return coba(async () => { await (await cms()).delete({ collection: "halaman", id, user, overrideAccess: false }); });
}

// Pengaturan toko

export type IsiToko = {
  nama: string; judulBagikan: string; deskripsi: string; logo: number | null; fotoBagikan: number | null; warnaUtama: string; warnaAksen: string;
  alamat: string; linkPeta: string; jamBuka: { hari: string; jam: string }[]; mediaSosial: { nama: string; link: string }[];
};

export async function simpanToko(d: IsiToko): Promise<Hasil> {
  const user = await wajibMasuk();
  return coba(async () => {
    if (!teks(d.nama)) throw new GagalSopan("Isi nama toko.");
    for (const w of [d.warnaUtama, d.warnaAksen]) if (!/^#[0-9a-f]{6}$/i.test(w)) throw new GagalSopan("Pakai kode warna seperti #e2a964.");
    const jamBuka = d.jamBuka.slice(0, 14).map((j) => ({ hari: teks(j.hari), jam: teks(j.jam) })).filter((j) => j.hari || j.jam);
    if (jamBuka.some((j) => !j.hari || !j.jam)) throw new GagalSopan("Lengkapi hari dan jam di setiap baris jam buka.");
    const mediaSosial = d.mediaSosial.slice(0, 12).map((m) => ({ nama: teks(m.nama, 60), link: linkAman(m.link, `Link ${teks(m.nama) || "media sosial"}`) })).filter((m) => m.nama || m.link);
    if (mediaSosial.some((m) => !m.nama || !m.link)) throw new GagalSopan("Lengkapi nama dan link di setiap media sosial.");
    await (await cms()).updateGlobal({
      slug: "toko", user, overrideAccess: false,
      data: {
        nama: teks(d.nama, 80), judulBagikan: teks(d.judulBagikan), deskripsi: teks(d.deskripsi, 500), logo: d.logo || null, fotoBagikan: d.fotoBagikan || null,
        warnaUtama: d.warnaUtama, warnaAksen: d.warnaAksen, alamat: teks(d.alamat, 500), linkPeta: linkAman(d.linkPeta, "Link Google Maps"), jamBuka, mediaSosial,
      },
    });
  });
}

// Pengguna. Hanya pemilik asli, bukan staf dan bukan akun demo.

export type IsiPengguna = { id?: number; nama: string; email: string; peran: "pemilik" | "staf"; sandi: string };
const SANDI_MIN = 10;

async function wajibPemilik() {
  const user = await wajibMasuk();
  if (!pemilikAsli(user)) throw new GagalSopan("Akunmu tidak punya izin untuk mengubah pengguna.");
  return user;
}

export async function simpanPengguna(d: IsiPengguna): Promise<Hasil> {
  return coba(async () => {
    const user = await wajibPemilik();
    const nama = teks(d.nama), email = teks(d.email).toLowerCase(), sandi = String(d.sandi ?? "");
    const peran = d.peran === "pemilik" ? ("pemilik" as const) : ("staf" as const);
    if (!nama) throw new GagalSopan("Isi nama pengguna.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new GagalSopan("Email belum benar. Contoh: nama@example.com.");
    if ((!d.id || sandi) && sandi.length < SANDI_MIN) throw new GagalSopan(`Kata sandi minimal ${SANDI_MIN} karakter.`);
    if (d.id === user.id && peran !== "pemilik") throw new GagalSopan("Kamu tidak bisa mengubah peranmu sendiri menjadi staf.");
    const p = await cms(), akses = { user, overrideAccess: false as const };
    const bentrok = await p.count({ collection: "pengguna", where: { and: [{ email: { equals: email } }, ...(d.id ? [{ id: { not_equals: d.id } }] : [])] } });
    if (bentrok.totalDocs) throw new GagalSopan("Email itu sudah dipakai pengguna lain.");
    if (!d.id) return (await p.create({ collection: "pengguna", data: { nama, email, peran, password: sandi }, ...akses })).id;
    const lama = await p.findByID({ collection: "pengguna", id: d.id, ...akses });
    if (lama.demo) throw new GagalSopan("Akun demo tidak bisa diubah.");
    await p.update({ collection: "pengguna", id: d.id, data: { nama, email, peran, ...(sandi && { password: sandi }) }, ...akses });
    // Sandi baru sekaligus membuka akun yang terkunci karena terlalu sering salah sandi.
    if (sandi) await p.unlock({ collection: "pengguna", data: { email } as never, overrideAccess: true });
    return d.id;
  });
}

export async function hapusPengguna(id: number): Promise<Hasil> {
  return coba(async () => {
    const user = await wajibPemilik();
    if (id === user.id) throw new GagalSopan("Kamu tidak bisa menghapus akunmu sendiri.");
    const p = await cms();
    if ((await p.findByID({ collection: "pengguna", id })).demo) throw new GagalSopan("Akun demo tidak bisa dihapus.");
    await p.delete({ collection: "pengguna", id, user, overrideAccess: false });
  });
}

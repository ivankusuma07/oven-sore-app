export const JENIS_SEKSI = [
  ["hero", "Hero"], ["kategori", "Kategori pilihan"], ["siap", "Produk siap kirim"], ["terbaru", "Produk terbaru"],
  ["promo", "Produk pilihan"], ["custom", "Kue custom"], ["tentang", "Tentang toko"], ["galeri", "Video dan galeri"],
  ["testimoni", "Testimoni"], ["cara", "Cara pesan"], ["faq", "Tanya jawab"], ["lokasi", "Lokasi dan jam buka"], ["ajakan", "Ajakan ke WhatsApp"],
] as const;
export type JenisSeksi = (typeof JENIS_SEKSI)[number][0];

/** Bagian yang bisa diisi di setiap jenis section, selain judul dan isi. */
export const BAGIAN_SEKSI: Partial<Record<JenisSeksi, { foto?: "satu" | "banyak"; video?: true; produk?: "satu" | "banyak"; butir?: { nama: string; judul: string; isi: string }; ket?: string }>> = {
  hero: { foto: "banyak" },
  siap: { ket: "Produknya terisi otomatis dari produk yang siap kirim." },
  terbaru: { ket: "Produknya terisi otomatis dari produk terbaru." },
  kategori: { ket: "Kategorinya diatur di menu Kategori." },
  promo: { produk: "banyak" },
  custom: { foto: "satu", produk: "satu" },
  tentang: { foto: "satu" },
  galeri: { foto: "banyak", video: true },
  testimoni: { butir: { nama: "testimoni", judul: "Nama pembeli", isi: "Testimoni" } },
  cara: { butir: { nama: "langkah", judul: "Langkah", isi: "Penjelasan" } },
  faq: { butir: { nama: "pertanyaan", judul: "Pertanyaan", isi: "Jawaban" } },
  lokasi: { ket: "Alamat, link peta, dan jam buka diatur di Pengaturan toko." },
};
export const YOUTUBE = /(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/;

export type FotoIsi = { id: number; url: string };
export type SeksiIsi = {
  k: string; jenis: JenisSeksi; judul: string; isi: string; tampil: boolean; foto: FotoIsi[]; video: string; produk: number[];
  butir: { k: string; judul: string; isi: string }[];
};
export type MenuIsi = { k: string; label: string; tujuan: string; tampil: boolean };

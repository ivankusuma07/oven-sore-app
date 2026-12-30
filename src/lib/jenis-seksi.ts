export const JENIS_SEKSI = [
  ["hero", "Hero"], ["kategori", "Kategori pilihan"], ["siap", "Produk siap kirim"], ["terbaru", "Produk terbaru"],
  ["promo", "Produk pilihan"], ["custom", "Kue custom"], ["tentang", "Tentang toko"], ["galeri", "Video dan galeri"],
  ["testimoni", "Testimoni"], ["cara", "Cara pesan"], ["faq", "Tanya jawab"], ["lokasi", "Lokasi dan jam buka"], ["ajakan", "Ajakan ke WhatsApp"],
] as const;
export type JenisSeksi = (typeof JENIS_SEKSI)[number][0];

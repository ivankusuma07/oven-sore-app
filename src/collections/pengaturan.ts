import type { Field, GlobalConfig } from "payload";
import { kolomPemilik, masuk, pemilik, pemilikDemo, semua } from "./akses";
import { seksi } from "./data";

export const TEMPLATE_ITEM =
  "{no}. {nama_produk}\nVarian: {varian}\nCatatan: {catatan}\nJumlah: {jumlah} {satuan}\nHarga: {harga}/{satuan}\nSubtotal: {subtotal}\n{link}";

const pesanan = (buka: string) =>
  `Halo {nama_toko}, saya {nama_pembeli} ${buka}:\nNo. permintaan: {no_order}\n\n{daftar_item}\n\nOngkir: {ongkir}\nEstimasi total: {total}\nTanggal: {tanggal}\nPengiriman: {pengiriman}\nAlamat: {alamat}\n\nMohon konfirmasi ketersediaannya. Terima kasih.`;

export const TEMPLATE = {
  pesanSekarang: pesanan("ingin memesan"),
  keranjang: pesanan("ingin memesan"),
  custom: pesanan("ingin memesan kue custom"),
  bayar:
    "Halo {nama_pembeli}, pesanan {no_order} sudah kami konfirmasi.\n\nTotal: {total}\n{jenis_bayar}: {jumlah_bayar}\n\nTransfer ke:\n{rekening}\n\nQRIS: {link_qris}\n\nMohon dibayar dalam {batas_bayar} jam, lalu kirim buktinya di chat ini. Terima kasih.",
  tanyaStok: "Halo {nama_toko}, apakah {nama_produk} sudah tersedia lagi?",
  tanyaUmum: "Halo {nama_toko}, saya ingin bertanya tentang kue yang ada di website.",
} as const;
export type JenisTemplate = keyof typeof TEMPLATE;

const menu = (name: string, label: string): Field => ({
  name, label, type: "array",
  fields: [
    { name: "label", type: "text", required: true },
    { name: "tujuan", type: "text", required: true },
    { name: "tampil", type: "checkbox", defaultValue: true },
  ],
});

export const Tampilan: GlobalConfig = {
  slug: "tampilan",
  label: "Beranda dan menu",
  access: { read: masuk, update: pemilikDemo },
  fields: [seksi(), menu("menuHeader", "Menu header"), menu("menuFooter", "Menu footer")],
};

const warna = (name: string, label: string, defaultValue: string): Field => ({
  name, label, type: "text", defaultValue,
  validate: (v: unknown) => !v || /^#[0-9a-f]{6}$/i.test(String(v)) || "Pakai kode warna seperti #e2a964",
});

export const Toko: GlobalConfig = {
  slug: "toko",
  label: "Pengaturan toko",
  access: { read: semua, update: pemilik },
  fields: [
    { name: "nama", type: "text", required: true, defaultValue: "Oven Sore" },
    { name: "logo", type: "upload", relationTo: "media" },
    { name: "judulBagikan", label: "Judul saat link dibagikan", type: "text" },
    { name: "deskripsi", type: "textarea" },
    { name: "fotoBagikan", label: "Gambar saat link dibagikan", type: "upload", relationTo: "media" },
    warna("warnaUtama", "Warna latar utama", "#e2a964"),
    warna("warnaAksen", "Warna tombol", "#8f2438"),
    { name: "alamat", type: "textarea" },
    { name: "linkPeta", type: "text", label: "Link Google Maps" },
    { name: "jamBuka", type: "array", fields: [{ name: "hari", type: "text", required: true }, { name: "jam", type: "text", required: true }] },
    { name: "mediaSosial", type: "array", fields: [{ name: "nama", type: "text", required: true }, { name: "link", type: "text", required: true }] },
  ],
};

export const TemplateWa: GlobalConfig = {
  slug: "template-wa",
  label: "Template WhatsApp",
  admin: { hidden: true },
  access: { read: masuk, update: pemilikDemo },
  fields: [
    { name: "nomor", type: "text", access: { update: kolomPemilik } },
    { name: "item", type: "textarea", defaultValue: TEMPLATE_ITEM },
    ...Object.entries(TEMPLATE).map(([name, defaultValue]): Field => ({ name, type: "textarea", defaultValue })),
  ],
};

export const Pembayaran: GlobalConfig = {
  slug: "pembayaran",
  admin: { hidden: true },
  access: { read: masuk, update: pemilik },
  fields: [
    {
      name: "rekening", type: "array",
      fields: [
        { name: "bank", type: "text", required: true },
        { name: "nomor", type: "text", required: true },
        { name: "atasNama", type: "text", required: true },
      ],
    },
    { name: "qrisAktif", type: "checkbox", defaultValue: true },
    { name: "qris", type: "upload", relationTo: "media" },
    { name: "dpAktif", type: "checkbox", defaultValue: true },
    { name: "dpPersen", type: "number", defaultValue: 50, min: 1, max: 99 },
    { name: "batasJam", type: "number", defaultValue: 24, min: 1 },
  ],
};

export const Pengiriman: GlobalConfig = {
  slug: "pengiriman",
  admin: { hidden: true },
  access: { read: masuk, update: pemilikDemo },
  fields: [
    { name: "ongkir", type: "checkbox", defaultValue: false },
    { name: "lacak", type: "checkbox", defaultValue: false },
    { name: "api", type: "checkbox", defaultValue: false },
    { name: "asal", type: "text" },
    { name: "kurir", type: "json" },
  ],
};

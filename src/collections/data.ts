import type { CollectionConfig, Field } from "payload";
import { APIError } from "payload";
import { JENIS_SEKSI } from "../lib/jenis-seksi";
import { MODE_DEMO } from "../lib/demo";
import { hanyaServer, kolomPemilik, masuk, pemilik, pemilikDemo, semua } from "./akses";

export const slugkan = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const slug = (dari: string): Field => ({
  name: "slug",
  type: "text",
  unique: true,
  index: true,
  admin: { position: "sidebar", description: "Kosongkan supaya dibuat otomatis." },
  hooks: {
    beforeValidate: [({ value, data }) => slugkan(value || data?.[dari] || "") || undefined],
  },
});

const tampil: Field = { name: "tampil", type: "checkbox", defaultValue: true };

export const Pengguna: CollectionConfig = {
  slug: "pengguna",
  labels: { singular: "Pengguna", plural: "Pengguna" },
  auth: { maxLoginAttempts: 8, lockTime: 10 * 60 * 1000 },
  admin: { useAsTitle: "nama", defaultColumns: ["nama", "email", "peran"] },
  access: {
    read: ({ req }) => (req.user ? (req.user.demo ? { id: { equals: req.user.id } } : true) : false),
    create: pemilik,
    update: pemilik,
    delete: pemilik,
    unlock: pemilik,
    admin: ({ req }) => !!req.user && !req.user.demo,
  },
  fields: [
    { name: "nama", type: "text", required: true },
    {
      name: "peran", type: "select", required: true, defaultValue: "staf", saveToJWT: true,
      access: { update: kolomPemilik },
      options: [{ label: "Pemilik", value: "pemilik" }, { label: "Staf", value: "staf" }],
    },
    { name: "demo", type: "checkbox", saveToJWT: true, admin: { hidden: true }, access: { create: () => false, update: () => false } },
  ],
};

const BATAS_FOTO = MODE_DEMO ? 5 : 12;

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Foto", plural: "Foto" },
  access: { read: semua, create: masuk, update: masuk, delete: masuk },
  admin: { useAsTitle: "alt" },
  hooks: {
    beforeOperation: [
      async ({ operation, req }) => {
        if (operation !== "create" || !req.user) return;
        if ((req.file?.size ?? 0) > BATAS_FOTO * 1024 * 1024)
          throw new APIError(`Ukuran foto paling besar ${BATAS_FOTO} MB.`, 400, null, true);
        if (req.user.demo) {
          const { totalDocs } = await req.payload.count({ collection: "media" });
          if (totalDocs >= 60)
            throw new APIError("Batas foto demo sudah tercapai. Coba lagi setelah pukul 03.00 WIB.", 400, null, true);
        }
      },
    ],
  },
  upload: {
    staticDir: "media",
    mimeTypes: ["image/jpeg", "image/png", "image/webp"],
    formatOptions: { format: "webp", options: { quality: 82 } },
    resizeOptions: { width: 2000, height: 2000, fit: "inside", withoutEnlargement: true },
    adminThumbnail: "kecil",
    imageSizes: [
      { name: "kecil", width: 240, withoutEnlargement: false, formatOptions: { format: "webp", options: { quality: 80 } } },
      { name: "sedang", width: 720, withoutEnlargement: false, formatOptions: { format: "webp", options: { quality: 80 } } },
      { name: "besar", width: 1600, withoutEnlargement: true, formatOptions: { format: "webp", options: { quality: 80 } } },
    ],
  },
  fields: [{ name: "alt", type: "text", label: "Teks alternatif", required: true }],
};

export const Kategori: CollectionConfig = {
  slug: "kategori",
  labels: { singular: "Kategori", plural: "Kategori" },
  defaultSort: "urutan",
  admin: { useAsTitle: "nama", defaultColumns: ["nama", "urutan", "tampil"] },
  access: { read: masuk, create: masuk, update: masuk, delete: masuk },
  fields: [
    { name: "nama", type: "text", required: true },
    slug("nama"),
    { name: "deskripsi", type: "textarea" },
    { name: "foto", type: "upload", relationTo: "media" },
    { name: "urutan", type: "number", defaultValue: 0 },
    tampil,
  ],
};

export const Produk: CollectionConfig = {
  slug: "produk",
  labels: { singular: "Produk", plural: "Produk" },
  admin: { useAsTitle: "nama", description: "Harga dan stok varian lebih mudah diubah di /admin/produk." },
  access: { read: masuk, create: masuk, update: masuk, delete: masuk },
  fields: [
    { name: "nama", type: "text", required: true },
    slug("nama"),
    { name: "kategori", type: "relationship", relationTo: "kategori", required: true, index: true },
    { name: "foto", type: "upload", relationTo: "media", hasMany: true },
    { name: "deskripsi", type: "textarea" },
    { name: "satuan", type: "text", required: true, defaultValue: "box" },
    { name: "minimumOrder", type: "number", required: true, min: 1, defaultValue: 1 },
    { name: "waktuPersiapan", type: "number", required: true, min: 0, defaultValue: 0, admin: { description: "Hari. Isi 0 jika siap kirim." } },
    { name: "habis", type: "checkbox", defaultValue: false },
    { name: "beratKirim", type: "number", min: 0, admin: { description: "Gram per satuan." } },
    {
      name: "layananKirim", type: "select", defaultValue: "semua",
      options: [{ label: "Semua layanan", value: "semua" }, { label: "Hanya hari yang sama", value: "sameday" }],
    },
    {
      name: "atribut", type: "array", labels: { singular: "Atribut", plural: "Atribut" },
      admin: { description: "Bebas sesuai jenis usaha, misalnya rasa atau bahan." },
      fields: [
        { name: "nama", type: "text", required: true },
        { name: "isi", type: "text", required: true, admin: { description: "Pisahkan dengan koma jika pembeli bisa memilih." } },
        { name: "dipilihPembeli", type: "checkbox", defaultValue: false },
      ],
    },
    { name: "custom", type: "checkbox", defaultValue: false, admin: { description: "Pesanan custom: kolom catatan ditonjolkan." } },
    { name: "labelCatatan", type: "text", admin: { description: "Misalnya: Tulisan di kue" } },
    tampil,
  ],
};

export const Varian: CollectionConfig = {
  slug: "varian",
  labels: { singular: "Varian", plural: "Varian" },
  defaultSort: "urutan",
  admin: { useAsTitle: "nama", hidden: true },
  access: { read: masuk, create: masuk, update: masuk, delete: masuk },
  fields: [
    { name: "produk", type: "relationship", relationTo: "produk", required: true, index: true },
    { name: "nama", type: "text", required: true },
    { name: "harga", type: "number", required: true, min: 0 },
    { name: "stok", type: "number", min: 0, admin: { description: "Kosongkan jika dibuat setelah dipesan." } },
    { name: "foto", type: "upload", relationTo: "media" },
    { name: "urutan", type: "number", defaultValue: 0 },
    tampil,
  ],
};

export const STATUS = ["baru", "dihubungi", "dibayar", "dikirim", "selesai", "batal"] as const;

export const PermintaanOrder: CollectionConfig = {
  slug: "permintaan-order",
  labels: { singular: "Pesanan", plural: "Pesanan" },
  defaultSort: "-createdAt",
  admin: { useAsTitle: "nomor", hidden: true },
  access: { read: masuk, create: hanyaServer, update: hanyaServer, delete: hanyaServer },
  fields: [
    { name: "nomor", type: "text", unique: true, index: true },
    { name: "kunci", type: "text", unique: true, index: true },
    { name: "nama", type: "text", required: true },
    { name: "nomorWhatsapp", type: "text", required: true },
    { name: "tanggal", type: "text", required: true },
    { name: "pengiriman", type: "select", required: true, options: ["ambil", "antar"] },
    { name: "kecamatan", type: "text" },
    { name: "alamat", type: "textarea" },
    {
      name: "item", type: "array", required: true,
      fields: [
        { name: "varianId", type: "number", required: true },
        { name: "slug", type: "text", required: true },
        { name: "nama", type: "text", required: true },
        { name: "varian", type: "text" },
        { name: "catatan", type: "text" },
        { name: "satuan", type: "text", required: true },
        { name: "harga", type: "number", required: true },
        { name: "jumlah", type: "number", required: true, min: 0 },
        { name: "preorder", type: "checkbox" },
        { name: "stokDiambil", type: "number", defaultValue: 0 },
      ],
    },
    { name: "ongkir", type: "number", defaultValue: 0 },
    { name: "kurir", type: "text" },
    { name: "estimasiTotal", type: "number", required: true },
    { name: "jumlahDibayar", type: "number", defaultValue: 0 },
    // Kapan pesanan menjadi penjualan, dan setiap uang yang masuk atau dikembalikan. Dipakai laporan.
    { name: "dibayarPada", type: "date", index: true },
    { name: "kas", type: "array", fields: [{ name: "tanggal", type: "date", required: true, index: true }, { name: "jumlah", type: "number", required: true }] },
    { name: "nomorResi", type: "text", index: true },
    { name: "status", type: "select", required: true, defaultValue: "baru", index: true, options: [...STATUS] },
    { name: "catatanAdmin", type: "textarea" },
  ],
};

export const Halaman: CollectionConfig = {
  slug: "halaman",
  labels: { singular: "Halaman", plural: "Halaman" },
  admin: { useAsTitle: "judul", defaultColumns: ["judul", "slug", "status"] },
  access: { read: masuk, create: pemilikDemo, update: pemilikDemo, delete: pemilikDemo },
  fields: [
    { name: "judul", type: "text", required: true },
    slug("judul"),
    { name: "deskripsi", type: "textarea", admin: { description: "Tampil di hasil pencarian dan saat link dibagikan." } },
    { name: "status", type: "select", defaultValue: "draf", required: true, options: [{ label: "Draf", value: "draf" }, { label: "Terbit", value: "terbit" }] },
    seksi(),
  ],
};

export const RiwayatPembayaran: CollectionConfig = {
  slug: "riwayat-pembayaran",
  labels: { singular: "Riwayat pembayaran", plural: "Riwayat pembayaran" },
  defaultSort: "-createdAt",
  admin: { useAsTitle: "ringkasan", defaultColumns: ["createdAt", "oleh", "ringkasan"] },
  access: { read: pemilik, create: hanyaServer, update: hanyaServer, delete: hanyaServer },
  fields: [
    { name: "oleh", type: "text", required: true },
    { name: "ringkasan", type: "textarea", required: true },
  ],
};

export function seksi(): Field {
  return {
    name: "seksi", type: "array", labels: { singular: "Section", plural: "Section" },
    fields: [
      { name: "jenis", type: "select", required: true, options: JENIS_SEKSI.map(([value, label]) => ({ value, label })) },
      { name: "judul", type: "text" },
      { name: "isi", type: "textarea" },
      { name: "foto", type: "upload", relationTo: "media", hasMany: true },
      { name: "video", type: "text", admin: { description: "Link YouTube, untuk section Video dan galeri." } },
      { name: "produk", type: "relationship", relationTo: "produk", hasMany: true, admin: { description: "Untuk section Produk pilihan dan Kue custom." } },
      {
        name: "butir", type: "array", labels: { singular: "Butir", plural: "Butir" },
        admin: { description: "Langkah, pertanyaan, atau testimoni." },
        fields: [{ name: "judul", type: "text", required: true }, { name: "isi", type: "textarea" }],
      },
      tampil,
    ],
  };
}

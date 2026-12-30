import path from "node:path";
import { fileURLToPath } from "node:url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { s3Storage } from "@payloadcms/storage-s3";
import { buildConfig } from "payload";
import sharp from "sharp";
import { Halaman, Kategori, Media, Pengguna, PermintaanOrder, Produk, RiwayatPembayaran, Varian } from "./collections/data";
import { Pembayaran, Pengiriman, Tampilan, TemplateWa, Toko } from "./collections/pengaturan";
import { SITUS } from "./lib/demo";
import { migrations } from "./migrations";

const dir = path.dirname(fileURLToPath(import.meta.url));
const e = process.env;

export default buildConfig({
  secret: e.PAYLOAD_SECRET || "",
  serverURL: SITUS,
  routes: { admin: "/cms" },
  graphQL: { disable: true },
  admin: {
    user: Pengguna.slug,
    importMap: { baseDir: dir, importMapFile: path.join(dir, "app/(payload)/cms/importMap.js") },
    meta: { titleSuffix: " | Oven Sore" },
  },
  collections: [Kategori, Halaman, Produk, Varian, Media, PermintaanOrder, Pengguna, RiwayatPembayaran],
  globals: [Toko, Tampilan, TemplateWa, Pembayaran, Pengiriman],
  db: postgresAdapter({
    pool: { connectionString: e.DATABASE_URL },
    migrationDir: path.join(dir, "migrations"),
    push: false,
    // Di server, migrasi yang belum jalan dijalankan saat aplikasi menyala.
    prodMigrations: migrations,
  }),
  plugins: [
    s3Storage({
      enabled: !!e.R2_BUCKET,
      bucket: e.R2_BUCKET || "",
      collections: {
        media: {
          disablePayloadAccessControl: true,
          generateFileURL: ({ filename, prefix }) =>
            [e.R2_PUBLIC_URL?.replace(/\/$/, ""), prefix, filename].filter(Boolean).join("/"),
        },
      },
      config: {
        region: "auto",
        forcePathStyle: true,
        endpoint: `https://${e.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
        credentials: { accessKeyId: e.R2_ACCESS_KEY_ID || "", secretAccessKey: e.R2_SECRET_ACCESS_KEY || "" },
      },
    }),
  ],
  sharp,
  typescript: { outputFile: path.join(dir, "payload-types.ts") },
});

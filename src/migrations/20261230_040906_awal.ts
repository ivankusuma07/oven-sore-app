import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_halaman_seksi_jenis" AS ENUM('hero', 'kategori', 'siap', 'terbaru', 'promo', 'custom', 'tentang', 'galeri', 'testimoni', 'cara', 'faq', 'lokasi', 'ajakan');
  CREATE TYPE "public"."enum_halaman_status" AS ENUM('draf', 'terbit');
  CREATE TYPE "public"."enum_produk_layanan_kirim" AS ENUM('semua', 'sameday');
  CREATE TYPE "public"."enum_permintaan_order_pengiriman" AS ENUM('ambil', 'antar');
  CREATE TYPE "public"."enum_permintaan_order_status" AS ENUM('baru', 'dihubungi', 'dibayar', 'dikirim', 'selesai', 'batal');
  CREATE TYPE "public"."enum_pengguna_peran" AS ENUM('pemilik', 'staf');
  CREATE TYPE "public"."enum_tampilan_seksi_jenis" AS ENUM('hero', 'kategori', 'siap', 'terbaru', 'promo', 'custom', 'tentang', 'galeri', 'testimoni', 'cara', 'faq', 'lokasi', 'ajakan');
  CREATE TABLE "kategori" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nama" varchar NOT NULL,
  	"slug" varchar,
  	"deskripsi" varchar,
  	"foto_id" integer,
  	"urutan" numeric DEFAULT 0,
  	"tampil" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "halaman_seksi_butir" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"judul" varchar NOT NULL,
  	"isi" varchar
  );
  
  CREATE TABLE "halaman_seksi" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"jenis" "enum_halaman_seksi_jenis" NOT NULL,
  	"judul" varchar,
  	"isi" varchar,
  	"video" varchar,
  	"tampil" boolean DEFAULT true
  );
  
  CREATE TABLE "halaman" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"judul" varchar NOT NULL,
  	"slug" varchar,
  	"deskripsi" varchar,
  	"status" "enum_halaman_status" DEFAULT 'draf' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "halaman_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer,
  	"produk_id" integer
  );
  
  CREATE TABLE "produk_atribut" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"nama" varchar NOT NULL,
  	"isi" varchar NOT NULL,
  	"dipilih_pembeli" boolean DEFAULT false
  );
  
  CREATE TABLE "produk" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nama" varchar NOT NULL,
  	"slug" varchar,
  	"kategori_id" integer NOT NULL,
  	"deskripsi" varchar,
  	"satuan" varchar DEFAULT 'box' NOT NULL,
  	"minimum_order" numeric DEFAULT 1 NOT NULL,
  	"waktu_persiapan" numeric DEFAULT 0 NOT NULL,
  	"habis" boolean DEFAULT false,
  	"berat_kirim" numeric,
  	"layanan_kirim" "enum_produk_layanan_kirim" DEFAULT 'semua',
  	"custom" boolean DEFAULT false,
  	"label_catatan" varchar,
  	"tampil" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "produk_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "varian" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"produk_id" integer NOT NULL,
  	"nama" varchar NOT NULL,
  	"harga" numeric NOT NULL,
  	"stok" numeric,
  	"foto_id" integer,
  	"urutan" numeric DEFAULT 0,
  	"tampil" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_kecil_url" varchar,
  	"sizes_kecil_width" numeric,
  	"sizes_kecil_height" numeric,
  	"sizes_kecil_mime_type" varchar,
  	"sizes_kecil_filesize" numeric,
  	"sizes_kecil_filename" varchar,
  	"sizes_sedang_url" varchar,
  	"sizes_sedang_width" numeric,
  	"sizes_sedang_height" numeric,
  	"sizes_sedang_mime_type" varchar,
  	"sizes_sedang_filesize" numeric,
  	"sizes_sedang_filename" varchar,
  	"sizes_besar_url" varchar,
  	"sizes_besar_width" numeric,
  	"sizes_besar_height" numeric,
  	"sizes_besar_mime_type" varchar,
  	"sizes_besar_filesize" numeric,
  	"sizes_besar_filename" varchar
  );
  
  CREATE TABLE "permintaan_order_item" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"varian_id" numeric NOT NULL,
  	"slug" varchar NOT NULL,
  	"nama" varchar NOT NULL,
  	"varian" varchar,
  	"catatan" varchar,
  	"satuan" varchar NOT NULL,
  	"harga" numeric NOT NULL,
  	"jumlah" numeric NOT NULL,
  	"preorder" boolean,
  	"stok_diambil" numeric DEFAULT 0
  );
  
  CREATE TABLE "permintaan_order" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nomor" varchar,
  	"kunci" varchar,
  	"nama" varchar NOT NULL,
  	"nomor_whatsapp" varchar NOT NULL,
  	"tanggal" varchar NOT NULL,
  	"pengiriman" "enum_permintaan_order_pengiriman" NOT NULL,
  	"kecamatan" varchar,
  	"alamat" varchar,
  	"ongkir" numeric DEFAULT 0,
  	"kurir" varchar,
  	"estimasi_total" numeric NOT NULL,
  	"jumlah_dibayar" numeric DEFAULT 0,
  	"nomor_resi" varchar,
  	"status" "enum_permintaan_order_status" DEFAULT 'baru' NOT NULL,
  	"catatan_admin" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "pengguna_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "pengguna" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nama" varchar NOT NULL,
  	"peran" "enum_pengguna_peran" DEFAULT 'staf' NOT NULL,
  	"demo" boolean,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "riwayat_pembayaran" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"oleh" varchar NOT NULL,
  	"ringkasan" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"kategori_id" integer,
  	"halaman_id" integer,
  	"produk_id" integer,
  	"varian_id" integer,
  	"media_id" integer,
  	"permintaan_order_id" integer,
  	"pengguna_id" integer,
  	"riwayat_pembayaran_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pengguna_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "toko_jam_buka" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hari" varchar NOT NULL,
  	"jam" varchar NOT NULL
  );
  
  CREATE TABLE "toko_media_sosial" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"nama" varchar NOT NULL,
  	"link" varchar NOT NULL
  );
  
  CREATE TABLE "toko" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nama" varchar DEFAULT 'Oven Sore' NOT NULL,
  	"logo_id" integer,
  	"judul_bagikan" varchar,
  	"deskripsi" varchar,
  	"foto_bagikan_id" integer,
  	"warna_utama" varchar DEFAULT '#e2a964',
  	"warna_aksen" varchar DEFAULT '#8f2438',
  	"alamat" varchar,
  	"link_peta" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "tampilan_seksi_butir" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"judul" varchar NOT NULL,
  	"isi" varchar
  );
  
  CREATE TABLE "tampilan_seksi" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"jenis" "enum_tampilan_seksi_jenis" NOT NULL,
  	"judul" varchar,
  	"isi" varchar,
  	"video" varchar,
  	"tampil" boolean DEFAULT true
  );
  
  CREATE TABLE "tampilan_menu_header" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"tujuan" varchar NOT NULL,
  	"tampil" boolean DEFAULT true
  );
  
  CREATE TABLE "tampilan_menu_footer" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"tujuan" varchar NOT NULL,
  	"tampil" boolean DEFAULT true
  );
  
  CREATE TABLE "tampilan" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "tampilan_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer,
  	"produk_id" integer
  );
  
  CREATE TABLE "template_wa" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nomor" varchar,
  	"item" varchar DEFAULT '{no}. {nama_produk}
  Varian: {varian}
  Catatan: {catatan}
  Jumlah: {jumlah} {satuan}
  Harga: {harga}/{satuan}
  Subtotal: {subtotal}
  {link}',
  	"pesan_sekarang" varchar DEFAULT 'Halo {nama_toko}, saya {nama_pembeli} ingin memesan:
  No. permintaan: {no_order}
  
  {daftar_item}
  
  Ongkir: {ongkir}
  Estimasi total: {total}
  Tanggal: {tanggal}
  Pengiriman: {pengiriman}
  Alamat: {alamat}
  
  Mohon konfirmasi ketersediaannya. Terima kasih.',
  	"keranjang" varchar DEFAULT 'Halo {nama_toko}, saya {nama_pembeli} ingin memesan:
  No. permintaan: {no_order}
  
  {daftar_item}
  
  Ongkir: {ongkir}
  Estimasi total: {total}
  Tanggal: {tanggal}
  Pengiriman: {pengiriman}
  Alamat: {alamat}
  
  Mohon konfirmasi ketersediaannya. Terima kasih.',
  	"custom" varchar DEFAULT 'Halo {nama_toko}, saya {nama_pembeli} ingin memesan kue custom:
  No. permintaan: {no_order}
  
  {daftar_item}
  
  Ongkir: {ongkir}
  Estimasi total: {total}
  Tanggal: {tanggal}
  Pengiriman: {pengiriman}
  Alamat: {alamat}
  
  Mohon konfirmasi ketersediaannya. Terima kasih.',
  	"bayar" varchar DEFAULT 'Halo {nama_pembeli}, pesanan {no_order} sudah kami konfirmasi.
  
  Total: {total}
  {jenis_bayar}: {jumlah_bayar}
  
  Transfer ke:
  {rekening}
  
  QRIS: {link_qris}
  
  Mohon dibayar dalam {batas_bayar} jam, lalu kirim buktinya di chat ini. Terima kasih.',
  	"tanya_stok" varchar DEFAULT 'Halo {nama_toko}, apakah {nama_produk} sudah tersedia lagi?',
  	"tanya_umum" varchar DEFAULT 'Halo {nama_toko}, saya ingin bertanya tentang kue yang ada di website.',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "pembayaran_rekening" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"bank" varchar NOT NULL,
  	"nomor" varchar NOT NULL,
  	"atas_nama" varchar NOT NULL
  );
  
  CREATE TABLE "pembayaran" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"qris_aktif" boolean DEFAULT true,
  	"qris_id" integer,
  	"dp_aktif" boolean DEFAULT true,
  	"dp_persen" numeric DEFAULT 50,
  	"batas_jam" numeric DEFAULT 24,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "pengiriman" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"ongkir" boolean DEFAULT false,
  	"lacak" boolean DEFAULT false,
  	"api" boolean DEFAULT false,
  	"asal" varchar,
  	"kurir" jsonb,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "kategori" ADD CONSTRAINT "kategori_foto_id_media_id_fk" FOREIGN KEY ("foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "halaman_seksi_butir" ADD CONSTRAINT "halaman_seksi_butir_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."halaman_seksi"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "halaman_seksi" ADD CONSTRAINT "halaman_seksi_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."halaman"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "halaman_rels" ADD CONSTRAINT "halaman_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."halaman"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "halaman_rels" ADD CONSTRAINT "halaman_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "halaman_rels" ADD CONSTRAINT "halaman_rels_produk_fk" FOREIGN KEY ("produk_id") REFERENCES "public"."produk"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "produk_atribut" ADD CONSTRAINT "produk_atribut_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."produk"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "produk" ADD CONSTRAINT "produk_kategori_id_kategori_id_fk" FOREIGN KEY ("kategori_id") REFERENCES "public"."kategori"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "produk_rels" ADD CONSTRAINT "produk_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."produk"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "produk_rels" ADD CONSTRAINT "produk_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "varian" ADD CONSTRAINT "varian_produk_id_produk_id_fk" FOREIGN KEY ("produk_id") REFERENCES "public"."produk"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "varian" ADD CONSTRAINT "varian_foto_id_media_id_fk" FOREIGN KEY ("foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "permintaan_order_item" ADD CONSTRAINT "permintaan_order_item_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."permintaan_order"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pengguna_sessions" ADD CONSTRAINT "pengguna_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pengguna"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_kategori_fk" FOREIGN KEY ("kategori_id") REFERENCES "public"."kategori"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_halaman_fk" FOREIGN KEY ("halaman_id") REFERENCES "public"."halaman"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_produk_fk" FOREIGN KEY ("produk_id") REFERENCES "public"."produk"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_varian_fk" FOREIGN KEY ("varian_id") REFERENCES "public"."varian"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_permintaan_order_fk" FOREIGN KEY ("permintaan_order_id") REFERENCES "public"."permintaan_order"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pengguna_fk" FOREIGN KEY ("pengguna_id") REFERENCES "public"."pengguna"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_riwayat_pembayaran_fk" FOREIGN KEY ("riwayat_pembayaran_id") REFERENCES "public"."riwayat_pembayaran"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_pengguna_fk" FOREIGN KEY ("pengguna_id") REFERENCES "public"."pengguna"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "toko_jam_buka" ADD CONSTRAINT "toko_jam_buka_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."toko"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "toko_media_sosial" ADD CONSTRAINT "toko_media_sosial_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."toko"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "toko" ADD CONSTRAINT "toko_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "toko" ADD CONSTRAINT "toko_foto_bagikan_id_media_id_fk" FOREIGN KEY ("foto_bagikan_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "tampilan_seksi_butir" ADD CONSTRAINT "tampilan_seksi_butir_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."tampilan_seksi"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tampilan_seksi" ADD CONSTRAINT "tampilan_seksi_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."tampilan"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tampilan_menu_header" ADD CONSTRAINT "tampilan_menu_header_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."tampilan"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tampilan_menu_footer" ADD CONSTRAINT "tampilan_menu_footer_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."tampilan"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tampilan_rels" ADD CONSTRAINT "tampilan_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."tampilan"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tampilan_rels" ADD CONSTRAINT "tampilan_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tampilan_rels" ADD CONSTRAINT "tampilan_rels_produk_fk" FOREIGN KEY ("produk_id") REFERENCES "public"."produk"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pembayaran_rekening" ADD CONSTRAINT "pembayaran_rekening_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pembayaran"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pembayaran" ADD CONSTRAINT "pembayaran_qris_id_media_id_fk" FOREIGN KEY ("qris_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "kategori_slug_idx" ON "kategori" USING btree ("slug");
  CREATE INDEX "kategori_foto_idx" ON "kategori" USING btree ("foto_id");
  CREATE INDEX "kategori_updated_at_idx" ON "kategori" USING btree ("updated_at");
  CREATE INDEX "kategori_created_at_idx" ON "kategori" USING btree ("created_at");
  CREATE INDEX "halaman_seksi_butir_order_idx" ON "halaman_seksi_butir" USING btree ("_order");
  CREATE INDEX "halaman_seksi_butir_parent_id_idx" ON "halaman_seksi_butir" USING btree ("_parent_id");
  CREATE INDEX "halaman_seksi_order_idx" ON "halaman_seksi" USING btree ("_order");
  CREATE INDEX "halaman_seksi_parent_id_idx" ON "halaman_seksi" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "halaman_slug_idx" ON "halaman" USING btree ("slug");
  CREATE INDEX "halaman_updated_at_idx" ON "halaman" USING btree ("updated_at");
  CREATE INDEX "halaman_created_at_idx" ON "halaman" USING btree ("created_at");
  CREATE INDEX "halaman_rels_order_idx" ON "halaman_rels" USING btree ("order");
  CREATE INDEX "halaman_rels_parent_idx" ON "halaman_rels" USING btree ("parent_id");
  CREATE INDEX "halaman_rels_path_idx" ON "halaman_rels" USING btree ("path");
  CREATE INDEX "halaman_rels_media_id_idx" ON "halaman_rels" USING btree ("media_id");
  CREATE INDEX "halaman_rels_produk_id_idx" ON "halaman_rels" USING btree ("produk_id");
  CREATE INDEX "produk_atribut_order_idx" ON "produk_atribut" USING btree ("_order");
  CREATE INDEX "produk_atribut_parent_id_idx" ON "produk_atribut" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "produk_slug_idx" ON "produk" USING btree ("slug");
  CREATE INDEX "produk_kategori_idx" ON "produk" USING btree ("kategori_id");
  CREATE INDEX "produk_updated_at_idx" ON "produk" USING btree ("updated_at");
  CREATE INDEX "produk_created_at_idx" ON "produk" USING btree ("created_at");
  CREATE INDEX "produk_rels_order_idx" ON "produk_rels" USING btree ("order");
  CREATE INDEX "produk_rels_parent_idx" ON "produk_rels" USING btree ("parent_id");
  CREATE INDEX "produk_rels_path_idx" ON "produk_rels" USING btree ("path");
  CREATE INDEX "produk_rels_media_id_idx" ON "produk_rels" USING btree ("media_id");
  CREATE INDEX "varian_produk_idx" ON "varian" USING btree ("produk_id");
  CREATE INDEX "varian_foto_idx" ON "varian" USING btree ("foto_id");
  CREATE INDEX "varian_updated_at_idx" ON "varian" USING btree ("updated_at");
  CREATE INDEX "varian_created_at_idx" ON "varian" USING btree ("created_at");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_kecil_sizes_kecil_filename_idx" ON "media" USING btree ("sizes_kecil_filename");
  CREATE INDEX "media_sizes_sedang_sizes_sedang_filename_idx" ON "media" USING btree ("sizes_sedang_filename");
  CREATE INDEX "media_sizes_besar_sizes_besar_filename_idx" ON "media" USING btree ("sizes_besar_filename");
  CREATE INDEX "permintaan_order_item_order_idx" ON "permintaan_order_item" USING btree ("_order");
  CREATE INDEX "permintaan_order_item_parent_id_idx" ON "permintaan_order_item" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "permintaan_order_nomor_idx" ON "permintaan_order" USING btree ("nomor");
  CREATE UNIQUE INDEX "permintaan_order_kunci_idx" ON "permintaan_order" USING btree ("kunci");
  CREATE INDEX "permintaan_order_nomor_resi_idx" ON "permintaan_order" USING btree ("nomor_resi");
  CREATE INDEX "permintaan_order_status_idx" ON "permintaan_order" USING btree ("status");
  CREATE INDEX "permintaan_order_updated_at_idx" ON "permintaan_order" USING btree ("updated_at");
  CREATE INDEX "permintaan_order_created_at_idx" ON "permintaan_order" USING btree ("created_at");
  CREATE INDEX "pengguna_sessions_order_idx" ON "pengguna_sessions" USING btree ("_order");
  CREATE INDEX "pengguna_sessions_parent_id_idx" ON "pengguna_sessions" USING btree ("_parent_id");
  CREATE INDEX "pengguna_updated_at_idx" ON "pengguna" USING btree ("updated_at");
  CREATE INDEX "pengguna_created_at_idx" ON "pengguna" USING btree ("created_at");
  CREATE UNIQUE INDEX "pengguna_email_idx" ON "pengguna" USING btree ("email");
  CREATE INDEX "riwayat_pembayaran_updated_at_idx" ON "riwayat_pembayaran" USING btree ("updated_at");
  CREATE INDEX "riwayat_pembayaran_created_at_idx" ON "riwayat_pembayaran" USING btree ("created_at");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_kategori_id_idx" ON "payload_locked_documents_rels" USING btree ("kategori_id");
  CREATE INDEX "payload_locked_documents_rels_halaman_id_idx" ON "payload_locked_documents_rels" USING btree ("halaman_id");
  CREATE INDEX "payload_locked_documents_rels_produk_id_idx" ON "payload_locked_documents_rels" USING btree ("produk_id");
  CREATE INDEX "payload_locked_documents_rels_varian_id_idx" ON "payload_locked_documents_rels" USING btree ("varian_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_permintaan_order_id_idx" ON "payload_locked_documents_rels" USING btree ("permintaan_order_id");
  CREATE INDEX "payload_locked_documents_rels_pengguna_id_idx" ON "payload_locked_documents_rels" USING btree ("pengguna_id");
  CREATE INDEX "payload_locked_documents_rels_riwayat_pembayaran_id_idx" ON "payload_locked_documents_rels" USING btree ("riwayat_pembayaran_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_pengguna_id_idx" ON "payload_preferences_rels" USING btree ("pengguna_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "toko_jam_buka_order_idx" ON "toko_jam_buka" USING btree ("_order");
  CREATE INDEX "toko_jam_buka_parent_id_idx" ON "toko_jam_buka" USING btree ("_parent_id");
  CREATE INDEX "toko_media_sosial_order_idx" ON "toko_media_sosial" USING btree ("_order");
  CREATE INDEX "toko_media_sosial_parent_id_idx" ON "toko_media_sosial" USING btree ("_parent_id");
  CREATE INDEX "toko_logo_idx" ON "toko" USING btree ("logo_id");
  CREATE INDEX "toko_foto_bagikan_idx" ON "toko" USING btree ("foto_bagikan_id");
  CREATE INDEX "tampilan_seksi_butir_order_idx" ON "tampilan_seksi_butir" USING btree ("_order");
  CREATE INDEX "tampilan_seksi_butir_parent_id_idx" ON "tampilan_seksi_butir" USING btree ("_parent_id");
  CREATE INDEX "tampilan_seksi_order_idx" ON "tampilan_seksi" USING btree ("_order");
  CREATE INDEX "tampilan_seksi_parent_id_idx" ON "tampilan_seksi" USING btree ("_parent_id");
  CREATE INDEX "tampilan_menu_header_order_idx" ON "tampilan_menu_header" USING btree ("_order");
  CREATE INDEX "tampilan_menu_header_parent_id_idx" ON "tampilan_menu_header" USING btree ("_parent_id");
  CREATE INDEX "tampilan_menu_footer_order_idx" ON "tampilan_menu_footer" USING btree ("_order");
  CREATE INDEX "tampilan_menu_footer_parent_id_idx" ON "tampilan_menu_footer" USING btree ("_parent_id");
  CREATE INDEX "tampilan_rels_order_idx" ON "tampilan_rels" USING btree ("order");
  CREATE INDEX "tampilan_rels_parent_idx" ON "tampilan_rels" USING btree ("parent_id");
  CREATE INDEX "tampilan_rels_path_idx" ON "tampilan_rels" USING btree ("path");
  CREATE INDEX "tampilan_rels_media_id_idx" ON "tampilan_rels" USING btree ("media_id");
  CREATE INDEX "tampilan_rels_produk_id_idx" ON "tampilan_rels" USING btree ("produk_id");
  CREATE INDEX "pembayaran_rekening_order_idx" ON "pembayaran_rekening" USING btree ("_order");
  CREATE INDEX "pembayaran_rekening_parent_id_idx" ON "pembayaran_rekening" USING btree ("_parent_id");
  CREATE INDEX "pembayaran_qris_idx" ON "pembayaran" USING btree ("qris_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "kategori" CASCADE;
  DROP TABLE "halaman_seksi_butir" CASCADE;
  DROP TABLE "halaman_seksi" CASCADE;
  DROP TABLE "halaman" CASCADE;
  DROP TABLE "halaman_rels" CASCADE;
  DROP TABLE "produk_atribut" CASCADE;
  DROP TABLE "produk" CASCADE;
  DROP TABLE "produk_rels" CASCADE;
  DROP TABLE "varian" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "permintaan_order_item" CASCADE;
  DROP TABLE "permintaan_order" CASCADE;
  DROP TABLE "pengguna_sessions" CASCADE;
  DROP TABLE "pengguna" CASCADE;
  DROP TABLE "riwayat_pembayaran" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "toko_jam_buka" CASCADE;
  DROP TABLE "toko_media_sosial" CASCADE;
  DROP TABLE "toko" CASCADE;
  DROP TABLE "tampilan_seksi_butir" CASCADE;
  DROP TABLE "tampilan_seksi" CASCADE;
  DROP TABLE "tampilan_menu_header" CASCADE;
  DROP TABLE "tampilan_menu_footer" CASCADE;
  DROP TABLE "tampilan" CASCADE;
  DROP TABLE "tampilan_rels" CASCADE;
  DROP TABLE "template_wa" CASCADE;
  DROP TABLE "pembayaran_rekening" CASCADE;
  DROP TABLE "pembayaran" CASCADE;
  DROP TABLE "pengiriman" CASCADE;
  DROP TYPE "public"."enum_halaman_seksi_jenis";
  DROP TYPE "public"."enum_halaman_status";
  DROP TYPE "public"."enum_produk_layanan_kirim";
  DROP TYPE "public"."enum_permintaan_order_pengiriman";
  DROP TYPE "public"."enum_permintaan_order_status";
  DROP TYPE "public"."enum_pengguna_peran";
  DROP TYPE "public"."enum_tampilan_seksi_jenis";`)
}

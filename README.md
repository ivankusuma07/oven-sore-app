# Oven Sore

Website katalog UMKM dengan pemesanan lewat WhatsApp. Next.js, Payload CMS, PostgreSQL, Tailwind CSS, Motion, dan ikon Lucide.

## Menjalankan

Perlu Docker dan Node.js 24.22 atau lebih baru (syarat resmi Payload).

```sh
npm install
cp .env.example .env        # isi PAYLOAD_SECRET dan ADMIN_PASSWORD
docker compose up -d        # PostgreSQL di port 5439
npm run setup               # migrasi dan data contoh
npm run dev
```

| Alamat | Isi |
| --- | --- |
| `/` | Website pembeli |
| `/admin` | Admin harian: pesanan, produk, tampilan, pengiriman, pembayaran, template WhatsApp |
| `/cms` | Admin Payload untuk pemilik: kategori, halaman bebas, isi section, pengaturan toko, pengguna |

Perintah lain: `npm test`, `npm run typecheck`, `npm run build`. Setelah mengubah koleksi, jalankan `npm run types` dan `npm run migrate:create nama`.

`SEED_ULANG=ya npm run seed` MENGHAPUS semua data dan mengisinya lagi dengan data contoh.

## Perlu diketahui

- `DEMO_MODE=true` hanya untuk website portofolio: tombol admin demo, data pembeli disamarkan, ongkir contoh, dan data direset setiap pukul 03.00 WIB. Jangan dinyalakan di website customer.
- Nomor WhatsApp toko diisi di Template WhatsApp. Selama kosong, WhatsApp meminta pembeli memilih kontak sendiri.
- Foto contoh di `src/seed/foto` dipotong dari lembar kontak brief, jadi resolusinya rendah. Ganti dengan file asli bernama sama, lalu isi ulang data contoh.
- Stok, status, dan harga pesanan hanya berubah lewat `src/lib/aksi-admin.ts` dan `src/lib/aksi-toko.ts`, di dalam satu transaksi.

## Server demo

Berjalan di VPS, folder `/opt/oven-sore`. Ganti `root@SERVER` dan `toko.example.com` dengan alamat aslinya. HTTPS diurus `edge-caddy` lewat `/opt/edge/sites/oven-sore.caddy`. Isi folder `deploy/` adalah salinan konfigurasinya. Rahasia hanya ada di server, di `.env` dan `app.env`.

Memperbarui (Git Bash, dari folder proyek), ganti `v2` setiap rilis:

```sh
docker build -t oven-sore:v2 .
docker save oven-sore:v2 | gzip | ssh root@SERVER 'gunzip | docker load'
ssh root@SERVER 'cd /opt/oven-sore && sed -i "s/^TAG=.*/TAG=v2/" .env && docker compose up -d --wait'
```

Untuk kembali ke versi lama, isi `TAG` dengan versi sebelumnya lalu jalankan `docker compose up -d --wait`. Migrasi database tidak ikut mundur.

Database dan foto dicadangkan setiap hari ke `/opt/oven-sore/backups`, disimpan 14 hari. Cadangan ini masih di server yang sama.

### Alamat gratis dari Vercel

Proyek Vercel di `deploy/vercel` hanya meneruskan semua permintaan ke VPS lewat jalur rahasia. Aplikasi, database, dan foto tetap di VPS, jadi rilis baru tidak perlu deploy ke Vercel.

Salin `vercel.example.json` menjadi `vercel.json`, isi alamat server dan kuncinya, samakan kunci itu di file Caddy, lalu jalankan `vercel deploy --prod` dari `deploy/vercel`. `vercel.json` tidak masuk Git karena berisi kunci.

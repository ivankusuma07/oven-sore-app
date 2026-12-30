"use client";
import { Bike, CircleAlert, LoaderCircle, MessageCircle, ShoppingBasket, Store, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { type ReactNode, useMemo, useRef, useState } from "react";
import { kirimPesanan } from "@/lib/aksi-toko";
import type { ProdukToko } from "@/lib/katalog";
import { tulisKeranjang, useKeranjang, useSiap } from "@/lib/keranjang";
import type { Kurir } from "@/lib/kurir";
import { type DataPembeli, type Galat, infoPesanan, itemPesan, kurirUntuk, lengkapi, periksaItem, periksaPembeli, pilihTemplate, siapHari } from "@/lib/order";
import { linkWa, rupiah, susunPesanan } from "@/lib/pesan";
import { tambahHari, tanggalPanjang } from "@/lib/tanggal";
import { Gambar } from "./gambar";
import { AngkaRupiah } from "./gerak";
import { Jumlah } from "./jumlah";
import { BundarRenda } from "./renda";

type Cadangan = { nomor: string; item: string; pesan: Record<"custom" | "pesanSekarang" | "keranjang", string>; toko: string; situs: string };

export function KeranjangKlien({ katalog, kurir, hariIni, cadangan, demo }: { katalog: ProdukToko[]; kurir: Kurir[]; hariIni: string; cadangan: Cadangan; demo: boolean }) {
  const isi = useKeranjang();
  const siap = useSiap();
  const items = useMemo(() => lengkapi(isi, katalog), [isi, katalog]);
  const hilang = isi.length - items.length;
  const [d, setD] = useState<DataPembeli>({ nama: "", wa: "", tanggal: "", pengiriman: "ambil", kecamatan: "", alamat: "", kurir: "" });
  const [galat, setGalat] = useState<Galat>({});
  const [kirim, setKirim] = useState(false);
  const [terkirim, setTerkirim] = useState<{ link: string; nomor: string } | null>(null);
  const kunci = useRef<{ isi: string; id: string } | null>(null);
  const form = useRef<HTMLFormElement>(null);

  const min = tambahHari(hariIni, siapHari(items));
  const pilihanKurir = d.pengiriman === "antar" ? kurirUntuk(items, kurir) : [];
  const k = pilihanKurir.find((x) => x.id === d.kurir);
  const subtotal = items.reduce((t, i) => t + i.varian.harga * i.jumlah, 0);
  const set = (x: Partial<DataPembeli>) => { setD({ ...d, ...x }); setGalat({ ...galat, ...Object.fromEntries(Object.keys(x).map((n) => [n, undefined])) }); };
  const ubah = (idx: number, jumlah: number) => tulisKeranjang(isi.map((x) => (x === asal(idx) ? { ...x, jumlah } : x)));
  // "lengkapi" menjaga urutan, jadi item ke-n selalu berasal dari isi keranjang yang masih dijual ke-n.
  const asal = (idx: number) => isi.filter((x) => katalog.some((p) => p.varian.some((v) => v.id === x.varianId)))[idx];

  async function pesan(e: React.FormEvent) {
    e.preventDefault();
    if (kirim) return;
    const g = periksaPembeli(d, siapHari(items), hariIni);
    const gi = periksaItem(items);
    if (gi) g.item = gi;
    setGalat(g);
    if (Object.keys(g).length) {
      requestAnimationFrame(() => (form.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-galat]'))?.focus());
      return;
    }
    setKirim(true);
    // Kunci tetap sama selama isinya sama, supaya klik ganda tidak membuat dua permintaan.
    const tanda = JSON.stringify([isi, d]);
    if (kunci.current?.isi !== tanda) kunci.current = { isi: tanda, id: Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("") };
    let hasil: { link: string; nomor: string };
    try {
      const r = await kirimPesanan(kunci.current.id, isi, d);
      if ("galat" in r) { setGalat(r.galat); setKirim(false); return; }
      hasil = r;
    } catch {
      // Server tidak terjangkau: WhatsApp tetap dibuka tanpa nomor, supaya pesanan tidak hilang.
      hasil = { nomor: "", link: linkWa(cadangan.nomor, susunPesanan({ pesan: cadangan.pesan[pilihTemplate(items)], item: cadangan.item }, itemPesan(items, cadangan.situs), infoPesanan(d, cadangan.toko, "", k), k?.tarif)) };
    }
    setTerkirim(hasil);
    setKirim(false);
    window.location.href = hasil.link;
  }

  if (!siap) return <div className="min-h-[50vh]" />;

  if (terkirim)
    return (
      <div className="mx-auto max-w-xl py-10 text-center" role="status">
        <motion.div initial={{ scale: 0, rotate: -120 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 130, damping: 13 }} className="mx-auto w-32">
          <BundarRenda className="grid aspect-square bg-karamel"><span className="grid h-full place-items-center"><MessageCircle aria-hidden size={48} /></span></BundarRenda>
        </motion.div>
        <h1 className="mt-6 text-[40px]">Tinggal tekan kirim</h1>
        <p className="mt-3 text-[18px]">{terkirim.nomor ? <>Nomor permintaanmu <strong>{terkirim.nomor}</strong>. </> : null}Pesanmu sudah terisi di WhatsApp. Pesanan baru kami terima setelah kamu menekan kirim di sana.</p>
        <a href={terkirim.link} className="tombol mt-7 bg-daun"><MessageCircle aria-hidden size={20} />Buka WhatsApp lagi</a>
        <div className="mt-3 flex flex-wrap justify-center gap-2.5">
          <button type="button" className="tombol-garis" onClick={() => setTerkirim(null)}>Ubah pesanan</button>
          <Link href="/katalog" onClick={() => tulisKeranjang([])} className="tombol-garis">Selesai, kosongkan keranjang</Link>
        </div>
      </div>
    );

  if (!isi.length)
    return (
      <motion.div initial={{ y: 16 }} animate={{ y: 0 }} className="mx-auto max-w-lg py-14 text-center">
        <motion.span className="inline-block" animate={{ rotate: [0, -9, 7, -4, 0] }} transition={{ duration: 0.9, delay: 0.3 }}><ShoppingBasket aria-hidden size={60} strokeWidth={1.6} /></motion.span>
        <h1 className="mt-4 text-[40px]">Keranjangmu masih kosong</h1>
        <p className="mt-3 text-[17px] text-redup">Pilih kue dulu, lalu isi tanggal dan cara pengirimannya di sini.</p>
        <Link href="/katalog" className="tombol mt-7 bg-beri">Lihat semua kue</Link>
      </motion.div>
    );

  return (
    <form ref={form} onSubmit={pesan} noValidate>
      <h1 className="mb-7 text-[clamp(2.4rem,6vw,3.4rem)]">Keranjang</h1>
      <div className="grid items-start gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
        <div>
          {hilang > 0 && (
            <p className="mb-3 flex flex-wrap items-center gap-3 rounded-xl bg-madu px-4 py-3">Ada {hilang} produk yang sudah tidak dijual.
              <button type="button" className="tombol-garis" onClick={() => tulisKeranjang(isi.filter((x) => items.some((i) => i.varianId === x.varianId)))}>Hapus</button></p>
          )}
          <ul className="border-t border-garis">
            <AnimatePresence initial={false}>
              {items.map((i, idx) => (
                <motion.li key={`${i.varianId}|${i.pilihan}|${i.catatan}`} layout exit={{ opacity: 0, x: -60 }} transition={{ type: "spring", stiffness: 300, damping: 30 }} className="flex gap-4 border-b border-garis py-5">
                  <Gambar foto={i.varian.foto ?? i.produk.foto[0]} alt="" sizes="96px" className="size-20 flex-none rounded-[14px] object-cover sm:size-24" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link href={`/produk/${i.produk.slug}`} className="font-judul text-[20px] leading-tight font-bold underline-offset-4 hover:underline">{i.produk.nama}</Link>
                        <p className="text-[15px] text-redup">{i.satuanVarian}, {rupiah(i.varian.harga)}/{i.produk.satuan}</p>
                        {i.catatan && <p className="text-[15px] break-words">Catatan: {i.catatan}</p>}
                      </div>
                      <button type="button" aria-label={`Hapus ${i.produk.nama} ${i.satuanVarian}`} onClick={() => { const a = asal(idx); tulisKeranjang(isi.filter((x) => x !== a)); }} className="-mt-2 -mr-2 grid size-11 flex-none place-items-center rounded-xl hover:bg-adonan"><Trash2 aria-hidden size={20} /></button>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <Jumlah n={i.jumlah} min={i.produk.min} maks={i.varian.stok ?? 999} ubah={(n) => ubah(idx, n)} nama={i.produk.nama} />
                      <AngkaRupiah nilai={i.varian.harga * i.jumlah} className="font-bold" />
                    </div>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>

          <section className="mt-9 grid gap-5" aria-labelledby="j-data">
            <h2 id="j-data" className="text-[27px]">Data pemesan</h2>
            <Isian label="Nama" galat={galat.nama} id="nama"><input id="nama" autoComplete="name" value={d.nama} onChange={(e) => set({ nama: e.target.value })} aria-invalid={!!galat.nama} aria-describedby={galat.nama ? "nama-g" : undefined} className="kolom" /></Isian>
            <Isian label="Nomor WhatsApp" galat={galat.wa} id="wa" bantu="Dipakai admin untuk mengonfirmasi pesananmu."><input id="wa" type="tel" inputMode="tel" autoComplete="tel" placeholder="0812-3456-7890" value={d.wa} onChange={(e) => set({ wa: e.target.value })} aria-invalid={!!galat.wa} aria-describedby="wa-b wa-g" className="kolom" /></Isian>
          </section>

          <section className="mt-9 grid gap-5" aria-labelledby="j-kirim">
            <h2 id="j-kirim" className="text-[27px]">Tanggal dan pengiriman</h2>
            <Isian label="Tanggal" galat={galat.tanggal} id="tanggal" bantu={siapHari(items) ? `Ada kue yang dibuat setelah dipesan. Paling cepat ${tanggalPanjang(min)}.` : "Semua kue di keranjangmu siap kirim hari ini."}>
              <input id="tanggal" type="date" min={min} max={tambahHari(hariIni, 365)} value={d.tanggal} onChange={(e) => set({ tanggal: e.target.value })} aria-invalid={!!galat.tanggal} aria-describedby="tanggal-b tanggal-g" className="kolom" />
            </Isian>
            <fieldset><legend className="sr-only">Cara menerima pesanan</legend>
              <div className="grid grid-cols-2 gap-2.5">
                {([["ambil", "Ambil di toko", Store], ["antar", "Diantar", Bike]] as const).map(([v, l, Ikon]) => (
                  <label key={v} className="relative flex min-h-14 items-center justify-center gap-2 rounded-xl border-[1.5px] border-tepi bg-white px-3 font-semibold has-[:checked]:border-tinta has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-daun">
                    <input type="radio" name="pengiriman" className="sr-only" checked={d.pengiriman === v} onChange={() => set({ pengiriman: v })} />
                    {d.pengiriman === v && <motion.span layoutId="cara-kirim" className="absolute inset-0 rounded-[10px] bg-madu" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                    <Ikon aria-hidden size={21} className="relative" /><span className="relative">{l}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <AnimatePresence initial={false}>
              {d.pengiriman === "antar" && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="-mx-1 overflow-hidden px-1">
                  <div className="grid gap-5 pb-1">
                    <Isian label="Kecamatan dan kota" galat={galat.kecamatan} id="kecamatan"><input id="kecamatan" placeholder="Coblong, Kota Bandung" value={d.kecamatan} onChange={(e) => set({ kecamatan: e.target.value })} aria-invalid={!!galat.kecamatan} aria-describedby="kecamatan-g" className="kolom" /></Isian>
                    <Isian label="Alamat lengkap" galat={galat.alamat} id="alamat" bantu="Jalan, nomor rumah, RT/RW, kelurahan, dan patokan."><textarea id="alamat" rows={3} autoComplete="street-address" value={d.alamat} onChange={(e) => set({ alamat: e.target.value })} aria-invalid={!!galat.alamat} aria-describedby="alamat-b alamat-g" className="kolom resize-y" /></Isian>
                    {pilihanKurir.length > 0 ? (
                      <fieldset><legend className="mb-2 font-bold">Pilih pengiriman</legend>
                        <div className="grid gap-2">
                          {[...pilihanKurir, { id: "", nama: "Tanya admin dulu", lama: "Untuk rute atau kurir lain", tarif: 0 }].map((x) => (
                            <label key={x.id} className="flex min-h-14 items-center justify-between gap-3 rounded-xl border-[1.5px] border-tepi bg-white px-4 py-2 text-[15px] transition-colors has-[:checked]:border-tinta has-[:checked]:bg-adonan has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-daun">
                              <input type="radio" name="kurir" className="sr-only" checked={(k?.id ?? "") === x.id} onChange={() => set({ kurir: x.id })} />
                              <span><strong className="font-semibold">{x.nama}</strong><br /><span className="text-redup">{x.lama}</span></span>{x.tarif > 0 && <strong>{rupiah(x.tarif)}</strong>}
                            </label>
                          ))}
                        </div>
                        <p className="mt-2 text-[14px] text-redup">Tarif contoh untuk demo.</p>
                      </fieldset>
                    ) : <p className="rounded-xl bg-adonan px-4 py-3.5">Ongkir dikonfirmasi admin lewat WhatsApp.</p>}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </div>

        <aside className="rounded-[18px] bg-adonan p-5 sm:p-6 lg:sticky lg:top-24">
          <h2 className="text-[24px]">Ringkasan</h2>
          <dl className="mt-4 grid gap-2.5">
            <div className="flex justify-between"><dt>Subtotal</dt><dd><AngkaRupiah nilai={subtotal} className="font-semibold" /></dd></div>
            {d.pengiriman === "antar" && <div className="flex justify-between gap-4"><dt>Ongkir</dt><dd className="text-right font-semibold">{k ? rupiah(k.tarif) : "Dikonfirmasi admin"}</dd></div>}
            <div className="mt-1 flex items-end justify-between border-t border-tepi pt-4"><dt className="font-bold">Estimasi total</dt><dd><AngkaRupiah nilai={subtotal + (k?.tarif ?? 0)} className="font-judul text-[31px] leading-none font-bold" /></dd></div>
          </dl>
          {galat.item && <p data-galat tabIndex={-1} role="alert" className="mt-4 flex gap-2 rounded-xl bg-white p-3 font-semibold text-beri"><CircleAlert aria-hidden size={20} className="mt-0.5 flex-none" />{galat.item}</p>}
          <button type="submit" disabled={kirim} className="tombol mt-5 min-h-[56px] w-full bg-daun text-[17px]">
            {kirim ? <><LoaderCircle aria-hidden className="animate-spin" size={20} />Menyiapkan pesan</> : <><MessageCircle aria-hidden size={21} />Pesan lewat WhatsApp</>}
          </button>
          <p className="mt-3 text-[15px]">WhatsApp terbuka dengan pesan yang sudah terisi. Kamu tinggal menekan kirim.</p>
          {demo && <p className="mt-3 text-[15px]"><strong>Website demo.</strong> Nama, nomor, alamat, dan catatanmu tidak disimpan. Pesannya bisa kamu kirim ke kontakmu sendiri.</p>}
        </aside>
      </div>
    </form>
  );
}

function Isian({ label, id, galat, bantu, children }: { label: string; id: string; galat?: string; bantu?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-bold">{label}</label>
      {children}
      {bantu && <p id={`${id}-b`} className="mt-1.5 text-[15px] text-redup">{bantu}</p>}
      <AnimatePresence>{galat && <motion.p id={`${id}-g`} role="alert" initial={{ x: -8 }} animate={{ x: [-8, 6, -3, 0] }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="mt-1.5 flex items-start gap-1.5 text-[15px] font-semibold text-beri"><CircleAlert aria-hidden size={18} className="mt-0.5 flex-none" />{galat}</motion.p>}</AnimatePresence>
    </div>
  );
}

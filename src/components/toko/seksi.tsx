import { ArrowRight, ChevronDown, Clock, ClipboardList, Cookie, MapPin, MessageCircle, ReceiptText, Send } from "lucide-react";
import Link from "next/link";
import { semuaKategori, semuaProduk, type SeksiToko, toko } from "@/lib/katalog";
import { linkTanya } from "@/lib/tanya";
import { Gambar } from "./gambar";
import { Butir, Deret, GarisLangkah, Muncul } from "./gerak";
import { Hero } from "./hero";
import { KartuProduk } from "./kartu-produk";
import { BundarRenda, TepiRenda } from "./renda";

const lebar = "mx-auto max-w-6xl px-4 sm:px-6";
const Judul = ({ s, terang }: { s: SeksiToko; terang?: boolean }) => (
  <Muncul className="mb-8 max-w-2xl">
    <h2 className="text-[clamp(2rem,4.6vw,3rem)]">{s.judul}</h2>
    {s.isi && <p className={`mt-3 text-[17px] ${terang ? "" : "text-redup"}`}>{s.isi}</p>}
  </Muncul>
);

export function DaftarSeksi({ seksi, halaman }: { seksi: SeksiToko[]; halaman?: boolean }) {
  return <>{seksi.map((s) => <Satu key={s.id} s={s} halaman={halaman} />)}</>;
}

async function Satu({ s }: { s: SeksiToko; halaman?: boolean }) {
  switch (s.jenis) {
    case "hero": return <Hero judul={s.judul} isi={s.isi} foto={s.foto} />;
    case "kategori": return <Kategori s={s} />;
    case "siap": case "terbaru": case "promo": return <DaftarProduk s={s} />;
    case "custom": return <Custom s={s} />;
    case "tentang": return <Tentang s={s} />;
    case "galeri": return <Galeri s={s} />;
    case "testimoni": return <Testimoni s={s} />;
    case "cara": return <Cara s={s} />;
    case "faq": return <Faq s={s} />;
    case "lokasi": return <Lokasi s={s} />;
    case "ajakan": return <Ajakan s={s} />;
  }
}

async function Kategori({ s }: { s: SeksiToko }) {
  const [kategori, produk] = await Promise.all([semuaKategori(), semuaProduk()]);
  return (
    <section className={`${lebar} py-14 sm:py-20`}>
      <Judul s={s} />
      <Deret as="ul" className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-6">
        {kategori.map((k) => (
          <Butir as="li" key={k.id}>
            <Link href={`/kategori/${k.slug}`} className="group block text-center">
              <BundarRenda className="aspect-square transition-transform duration-700 ease-out group-hover:rotate-[22.5deg]">
                <Gambar foto={k.foto} alt="" sizes="(min-width: 768px) 260px, 46vw" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 group-hover:-rotate-[22.5deg]" />
              </BundarRenda>
              <h3 className="mt-3 text-[21px] underline-offset-4 group-hover:underline">{k.nama}</h3>
              <p className="text-[15px] text-redup">{produk.filter((p) => p.kategori.slug === k.slug).length} produk</p>
            </Link>
          </Butir>
        ))}
      </Deret>
    </section>
  );
}

async function DaftarProduk({ s }: { s: SeksiToko }) {
  const semua = await semuaProduk();
  const daftar = s.jenis === "siap" ? semua.filter((p) => !p.siap && !p.habis) : s.jenis === "terbaru" ? semua.toReversed().slice(0, 8) : semua.filter((p) => s.produk.includes(p.id));
  if (!daftar.length) return null;
  return (
    <section className={`${lebar} py-14 sm:py-20`}>
      <Judul s={s} />
      <Deret as="ul" className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
        {daftar.map((p) => <Butir as="li" key={p.id}><KartuProduk p={p} /></Butir>)}
        {s.jenis === "siap" && (
          <Butir as="li" className="flex">
            <Link href="/katalog" className="group flex aspect-square w-full flex-col self-start items-start justify-between rounded-[18px] bg-adonan p-5 font-judul text-[21px] leading-tight font-bold sm:text-[25px]">
              Lihat semua kue
              <span className="grid size-12 place-items-center rounded-full bg-tinta text-white transition-transform group-hover:translate-x-1.5"><ArrowRight aria-hidden /></span>
            </Link>
          </Butir>
        )}
      </Deret>
    </section>
  );
}

async function Custom({ s }: { s: SeksiToko }) {
  const p = (await semuaProduk()).find((x) => s.produk.includes(x.id));
  return (
    <section className="bg-latar">
      <div className="rotate-180"><TepiRenda warna="var(--color-tinta)" /></div>
      <div className="bg-tinta text-white">
        <div className={`${lebar} grid items-center gap-8 py-14 md:grid-cols-2 md:gap-14 md:py-20`}>
          <Muncul>
            <Gambar foto={s.foto[0] ?? p?.foto[0]} sizes="(min-width: 768px) 520px, 92vw" className="aspect-[5/4] w-full rounded-[18px] object-cover" />
          </Muncul>
          <Muncul>
            <h2 className="text-[clamp(2.1rem,5vw,3.5rem)] text-karamel">{s.judul}</h2>
            <p className="mt-4 max-w-[42ch] text-[18px]">{s.isi}</p>
            <Link href={p ? `/produk/${p.slug}` : "/katalog"} className="tombol group mt-7 bg-karamel text-tinta">Buat pesanan custom <ArrowRight aria-hidden size={20} className="transition-transform group-hover:translate-x-1" /></Link>
          </Muncul>
        </div>
      </div>
      <TepiRenda warna="var(--color-tinta)" />
    </section>
  );
}

function Tentang({ s }: { s: SeksiToko }) {
  return (
    <section className={`${lebar} grid items-center gap-8 py-14 sm:py-20 md:grid-cols-[1fr_1.2fr] md:gap-14`}>
      <Muncul>
        <h2 className="text-[clamp(2rem,4.6vw,3rem)]">{s.judul}</h2>
        <p className="mt-4 max-w-[46ch] text-[18px] whitespace-pre-line text-redup">{s.isi}</p>
      </Muncul>
      {s.foto[0] && <Muncul><Gambar foto={s.foto[0]} sizes="(min-width: 768px) 600px, 92vw" className="aspect-[5/4] w-full rounded-[18px] object-cover" /></Muncul>}
    </section>
  );
}

function Galeri({ s }: { s: SeksiToko }) {
  const id = s.video.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)?.[1];
  return (
    <section className={`${lebar} py-14 sm:py-20`}>
      <Judul s={s} />
      {id && <iframe title={s.judul || "Video"} src={`https://www.youtube-nocookie.com/embed/${id}`} loading="lazy" allowFullScreen className="mb-6 aspect-video w-full rounded-[18px]" />}
      <Deret as="ul" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {s.foto.map((f, i) => <Butir as="li" key={i} className={i % 3 === 0 ? "md:mt-8" : ""}><Gambar foto={f} sizes="(min-width: 768px) 270px, 46vw" className="aspect-[4/5] w-full rounded-[18px] object-cover" /></Butir>)}
      </Deret>
    </section>
  );
}

function Testimoni({ s }: { s: SeksiToko }) {
  if (!s.butir.length) return null;
  return (
    <section className={`${lebar} py-14 sm:py-20`}>
      <Judul s={s} />
      <Deret className="grid gap-4 md:grid-cols-3">
        {s.butir.map((b, i) => <Butir key={i} className="rounded-[18px] bg-adonan p-6"><blockquote className="text-[17px]">{b.isi}</blockquote><p className="mt-4 font-bold">{b.judul}</p></Butir>)}
      </Deret>
    </section>
  );
}

const IKON = [Cookie, ClipboardList, Send, ReceiptText];
function Cara({ s }: { s: SeksiToko }) {
  return (
    <section id="cara" className={`${lebar} py-14 sm:py-20`}>
      <Judul s={s} />
      <div className="relative">
        {s.butir.length === 4 && <GarisLangkah />}
        <Deret as="ol" className="relative grid gap-7 lg:grid-cols-4 lg:gap-6">
          {s.butir.map((b, i) => {
            const Ikon = IKON[i % IKON.length];
            return (
              <Butir as="li" key={i} className="flex gap-4 lg:flex-col lg:items-center lg:text-center">
                <span className="grid size-14 flex-none place-items-center rounded-full bg-karamel"><Ikon aria-hidden size={26} /></span>
                <div><h3 className="text-[21px]">{i + 1}. {b.judul}</h3><p className="mt-1.5 max-w-[34ch] text-redup">{b.isi}</p></div>
              </Butir>
            );
          })}
        </Deret>
      </div>
    </section>
  );
}

function Faq({ s }: { s: SeksiToko }) {
  return (
    <section className={`${lebar} py-14 sm:py-20`}>
      <Judul s={s} />
      <div className="max-w-3xl border-b border-tepi">
        {s.butir.map((b, i) => (
          <details key={i} className="group border-t border-tepi">
            <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-3 text-[18px] font-semibold [&::-webkit-details-marker]:hidden">
              {b.judul}<ChevronDown aria-hidden className="flex-none transition-transform group-open:rotate-180" />
            </summary>
            <p className="max-w-[62ch] pb-5 text-redup">{b.isi}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

async function Lokasi({ s }: { s: SeksiToko }) {
  const t = await toko();
  return (
    <section id="lokasi" className="bg-adonan">
      <div className={`${lebar} grid gap-10 py-14 sm:py-20 md:grid-cols-2`}>
        <Muncul>
          <h2 className="text-[clamp(2rem,4.6vw,3rem)]">{s.judul}</h2>
          {s.isi && <p className="mt-3 text-[17px]">{s.isi}</p>}
          <p className="mt-6 flex gap-3 text-[17px] font-semibold whitespace-pre-line"><MapPin aria-hidden className="mt-0.5 flex-none" />{t.alamat}</p>
          {t.linkPeta && <a href={t.linkPeta} target="_blank" rel="noopener" className="tombol-garis mt-5">Buka di Google Maps</a>}
        </Muncul>
        <Muncul>
          <dl>
            {(t.jamBuka ?? []).map((j) => (
              <div key={j.id} className="flex items-center justify-between gap-4 border-b border-tepi py-4 text-[17px]">
                <dt className="flex items-center gap-3"><Clock aria-hidden size={20} />{j.hari}</dt><dd className="font-semibold">{j.jam}</dd>
              </div>
            ))}
          </dl>
        </Muncul>
      </div>
    </section>
  );
}

async function Ajakan({ s }: { s: SeksiToko }) {
  return (
    <section className="bg-karamel">
      <Muncul className={`${lebar} py-14 text-center sm:py-20`}>
        <h2 className="text-[clamp(2rem,4.6vw,3rem)]">{s.judul}</h2>
        {s.isi && <p className="mt-3 text-[18px]">{s.isi}</p>}
        <a href={await linkTanya()} target="_blank" rel="noopener" className="tombol mt-7 bg-daun"><MessageCircle aria-hidden size={20} />Tanya lewat WhatsApp</a>
      </Muncul>
    </section>
  );
}

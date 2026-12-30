import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { MotionProvider } from "@/components/toko/gerak";
import { Kepala, WaMengambang } from "@/components/toko/kerangka";
import { SITUS } from "@/lib/demo";
import { fitur } from "@/lib/fitur";
import { fotoDari, menuTampil, tampilan, toko } from "@/lib/katalog";
import { linkTanya } from "@/lib/tanya";
import "./toko.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await toko();
  const judul = t.judulBagikan || t.nama;
  const foto = fotoDari(t.fotoBagikan);
  return {
    metadataBase: new URL(SITUS),
    title: { default: judul, template: `%s | ${t.nama}` },
    description: t.deskripsi,
    openGraph: { type: "website", locale: "id_ID", siteName: t.nama, title: judul, description: t.deskripsi || "", images: foto ? [foto.sedang] : [] },
  };
}

export default async function Layout({ children }: { children: ReactNode }) {
  const [t, v, f, wa] = await Promise.all([toko(), tampilan(), fitur(), linkTanya()]);
  return (
    <html lang="id" data-scroll-behavior="smooth" style={{ "--utama": t.warnaUtama || undefined, "--aksen": t.warnaAksen || undefined } as React.CSSProperties}>
      <body className="flex min-h-dvh flex-col">
        <noscript><style>{"[data-muncul]{opacity:1!important;transform:none!important}"}</style></noscript>
        <a href="#isi" className="sr-only z-50 rounded-xl bg-tinta px-4 py-3 text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Langsung ke isi</a>
        <MotionProvider>
          <Kepala nama={t.nama} logo={fotoDari(t.logo)?.kecil} menu={menuTampil(v.menuHeader)} />
          <main id="isi" className="flex-1">{children}</main>
          <footer className="bg-tinta text-white">
            <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-x-12 gap-y-8 px-4 pt-12 pb-24 sm:px-6 sm:pb-12">
              <div className="max-w-xs">
                <p className="font-judul text-[28px] font-bold text-karamel">{t.nama}</p>
                <p className="mt-2 whitespace-pre-line text-[#e5d6cb]">{t.alamat}</p>
              </div>
              <nav aria-label="Menu bawah">
                <ul className="grid gap-x-10 sm:grid-cols-2">
                  {menuTampil(v.menuFooter).map((m) => <li key={m.tujuan + m.label}><Link href={m.tujuan} className="flex min-h-11 items-center underline-offset-4 hover:underline">{m.label}</Link></li>)}
                  {f.lacak && <li><Link href="/lacak" className="flex min-h-11 items-center underline-offset-4 hover:underline">Lacak pesanan</Link></li>}
                  <li><a href={wa} target="_blank" rel="noopener" className="flex min-h-11 items-center underline-offset-4 hover:underline">Tanya lewat WhatsApp</a></li>
                  {(t.mediaSosial ?? []).map((m) => <li key={m.id}><a href={m.link} target="_blank" rel="noopener" className="flex min-h-11 items-center underline-offset-4 hover:underline">{m.nama}</a></li>)}
                </ul>
              </nav>
            </div>
          </footer>
          <WaMengambang link={wa} />
        </MotionProvider>
      </body>
    </html>
  );
}

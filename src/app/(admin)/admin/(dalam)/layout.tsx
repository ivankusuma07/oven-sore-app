import { ExternalLink, LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { MenuAdmin } from "@/components/admin/menu";
import { pemilikAsli, pemilikAtauDemo } from "@/collections/akses";
import { keluar } from "@/lib/aksi-admin";
import { modul } from "@/lib/fitur";
import { toko } from "@/lib/katalog";
import { cms, wajibMasuk } from "@/lib/payload";

export default async function Layout({ children }: { children: ReactNode }) {
  const u = await wajibMasuk();
  const [t, baru] = await Promise.all([toko(), (await cms()).count({ collection: "permintaan-order", where: { status: { equals: "baru" } } })]);
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[230px_1fr]">
      <aside className="bg-tinta px-3.5 py-[18px] text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:overflow-y-auto">
        <div className="px-2.5 pb-3.5"><p className="font-judul text-[23px] leading-tight font-bold text-karamel">{t.nama}</p><p className="text-[14px] text-[#e5d6cb]">Halaman admin</p></div>
        <MenuAdmin laporan={modul("laporan")} baru={baru.totalDocs} peran={pemilikAtauDemo(u)} asli={pemilikAsli(u)} />
        <div className="mt-2 grid grid-cols-2 gap-1 border-t border-white/20 pt-2 lg:mt-auto lg:grid-cols-1">
          <a href="/" target="_blank" className="flex min-h-11 items-center gap-2.5 rounded-[10px] px-3 text-[15px] hover:bg-white/10"><ExternalLink aria-hidden size={18} />Lihat website</a>
          <form action={keluar}><button className="flex min-h-11 w-full items-center gap-2.5 rounded-[10px] px-3 text-[15px] hover:bg-white/10"><LogOut aria-hidden size={18} />Keluar</button></form>
        </div>
      </aside>
      <main className="min-w-0 px-4 pt-6 pb-10 sm:px-9">
        {u.demo && <div role="status" className="mb-[22px] rounded-[14px] bg-madu px-4 py-3"><strong>Mode demo.</strong> Coba ubah apa saja. Data kembali seperti semula setiap pukul 03.00 WIB. Pengaturan toko, nomor WhatsApp, rekening, dan QRIS dikunci.</div>}
        {children}
      </main>
    </div>
  );
}

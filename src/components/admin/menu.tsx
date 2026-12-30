"use client";
import { Cookie, CreditCard, LayoutTemplate, type LucideIcon, MessageSquareText, Settings, ShoppingBag, Truck } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const MENU: [string, string, LucideIcon][] = [
  ["/admin/pesanan", "Pesanan", ShoppingBag], ["/admin/produk", "Produk", Cookie], ["/admin/tampilan", "Tampilan website", LayoutTemplate],
  ["/admin/pengiriman", "Pengiriman", Truck], ["/admin/pembayaran", "Pembayaran", CreditCard], ["/admin/template-wa", "Template WhatsApp", MessageSquareText],
];

export function MenuAdmin({ baru, lanjutan }: { baru: number; lanjutan: boolean }) {
  const jalur = usePathname();
  return (
    <nav aria-label="Menu admin" className="grid grid-cols-2 gap-1 lg:grid-cols-1">
      {MENU.map(([tujuan, nama, Ikon]) => {
        const on = jalur.startsWith(tujuan);
        return <Link key={tujuan} href={tujuan} aria-current={on ? "page" : undefined} className={`flex min-h-[46px] items-center gap-2.5 rounded-[10px] px-3 py-1.5 text-[15px] leading-tight font-semibold ${on ? "bg-karamel text-tinta" : "hover:bg-white/10"}`}><Ikon aria-hidden size={19} className="flex-none" />{nama}{tujuan === "/admin/pesanan" && baru > 0 && ` (${baru} baru)`}</Link>;
      })}
      {lanjutan && <a href="/cms" className="flex min-h-[46px] items-center gap-2.5 rounded-[10px] px-3 text-[15px] leading-tight font-semibold hover:bg-white/10"><Settings aria-hidden size={19} className="flex-none" />Pengaturan lain</a>}
    </nav>
  );
}

"use client";
import { ChartColumn, Cookie, CreditCard, FileText, LayoutTemplate, type LucideIcon, MessageSquareText, ShoppingBag, Store, Tags, Truck, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Kolom terakhir: siapa yang melihat menu ini. "peran" termasuk akun demo, "asli" tidak.
const MENU: [string, string, LucideIcon, ("peran" | "asli")?][] = [
  ["/admin/pesanan", "Pesanan", ShoppingBag], ["/admin/laporan", "Laporan", ChartColumn, "peran"], ["/admin/produk", "Produk", Cookie], ["/admin/kategori", "Kategori", Tags],
  ["/admin/tampilan", "Tampilan website", LayoutTemplate], ["/admin/halaman", "Halaman", FileText, "peran"],
  ["/admin/pengiriman", "Pengiriman", Truck], ["/admin/pembayaran", "Pembayaran", CreditCard], ["/admin/template-wa", "Template WhatsApp", MessageSquareText],
  ["/admin/toko", "Pengaturan toko", Store], ["/admin/pengguna", "Pengguna", Users, "asli"],
];

export function MenuAdmin({ baru, peran, asli, laporan }: { laporan: boolean; baru: number; peran: boolean; asli: boolean }) {
  const jalur = usePathname();
  return (
    <nav aria-label="Menu admin" className="grid grid-cols-2 gap-1 lg:grid-cols-1">
      {MENU.filter(([t, , , s]) => (laporan || t !== "/admin/laporan") && (!s || (s === "asli" ? asli : peran))).map(([tujuan, nama, Ikon]) => {
        const on = jalur.startsWith(tujuan);
        return <Link key={tujuan} href={tujuan} aria-current={on ? "page" : undefined} className={`flex min-h-[46px] items-center gap-2.5 rounded-[10px] px-3 py-1.5 text-[15px] leading-tight font-semibold ${on ? "bg-karamel text-tinta" : "hover:bg-white/10"}`}><Ikon aria-hidden size={19} className="flex-none" />{nama}{tujuan === "/admin/pesanan" && baru > 0 && ` (${baru} baru)`}</Link>;
      })}
    </nav>
  );
}

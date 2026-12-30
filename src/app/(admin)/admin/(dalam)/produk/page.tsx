import { TabelProduk } from "@/components/admin/tabel-produk";
import { daftarProdukAdmin } from "@/lib/admin-data";

export const metadata = { title: "Produk" };
export default async function Produk() { return <TabelProduk awal={await daftarProdukAdmin()} />; }

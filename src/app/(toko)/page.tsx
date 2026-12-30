import { DaftarSeksi } from "@/components/toko/seksi";
import { bentukSeksi, tampilan } from "@/lib/katalog";

export default async function Beranda() {
  return <DaftarSeksi seksi={bentukSeksi((await tampilan()).seksi)} />;
}

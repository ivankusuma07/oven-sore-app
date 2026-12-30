import { CookingPot } from "lucide-react";
import Link from "next/link";

export default function TidakAda() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <CookingPot aria-hidden size={52} className="mx-auto" />
      <h1 className="mt-5 text-[40px]">Halaman ini tidak ada</h1>
      <p className="mt-3 text-[17px] text-redup">Alamatnya mungkin salah, atau produknya sudah tidak dijual.</p>
      <Link href="/katalog" className="tombol mt-7 bg-beri">Lihat semua kue</Link>
    </div>
  );
}

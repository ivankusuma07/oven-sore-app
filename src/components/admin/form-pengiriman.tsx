"use client";
import { Info } from "lucide-react";
import { useState } from "react";
import { simpanPengiriman } from "@/lib/aksi-admin";
import { KURIR } from "@/lib/kurir";
import { rupiah } from "@/lib/pesan";
import { Kartu, KepalaHalaman, Kolom, Saklar, useSimpan } from "./ui";

export function FormPengiriman({ awal, demo }: { awal: { ongkir: boolean; lacak: boolean; api: boolean; asal: string; kurir: string[] }; demo: boolean }) {
  const [d, setD] = useState(awal);
  const set = (x: Partial<typeof d>) => setD({ ...d, ...x });
  const { tombol, galat } = useSimpan(d, () => simpanPengiriman(d));
  const hidup = demo && d.api, ongkir = hidup && d.ongkir;
  const baris = (nama: string, ket: string, on: boolean, ubah: (b: boolean) => void) => <div key={nama} className="flex items-center gap-3 border-t border-garis py-2"><span className={`min-w-0 flex-1 font-semibold ${on ? "" : "text-redup"}`}>{nama}{ket && <span className="block text-[15px] font-normal text-redup">{ket}</span>}</span><Saklar on={on} label={nama} ubah={ubah} /></div>;
  return (
    <>
      <KepalaHalaman judul="Pengiriman">{tombol()}</KepalaHalaman>
      {galat}
      <p className="mb-5 flex gap-2.5 rounded-xl bg-adonan px-4 py-3"><Info aria-hidden size={20} className="mt-0.5 flex-none" />{demo ? "Website demo memakai tarif dan status paket contoh, tanpa memanggil api.co.id." : "Koneksi langsung ke api.co.id belum dipasang (fase 2). Sampai saat itu, ongkir selalu dikonfirmasi admin dan halaman lacak tidak tampil."}</p>
      <div className="grid items-start gap-[26px] xl:grid-cols-[1fr_320px]">
        <div className="grid min-w-0 gap-5">
          <Kartu judul="Fitur untuk pembeli" ket={d.api ? "Tiap fitur bisa dimatikan sendiri." : "Keduanya berhenti selama koneksi API mati. Pilihanmu tetap tersimpan."}>
            {baris("Estimasi ongkir", "Pembeli memilih kurir dan melihat ongkirnya di keranjang.", d.ongkir, (ongkir) => set({ ongkir }))}
            {baris("Lacak pesanan", "Pembeli mengecek status paket dengan nomor resi.", d.lacak, (lacak) => set({ lacak }))}
          </Kartu>
          <Kartu judul="Koneksi api.co.id" ket={d.api ? "Dipakai untuk ongkir dan status paket." : "API mati. Pesanan lewat WhatsApp tetap berjalan."} kanan={<Saklar on={d.api} label="Koneksi api.co.id" ubah={(api) => set({ api })} />}>
            {d.api && <Kolom label="Kecamatan asal kiriman"><input value={d.asal} onChange={(e) => set({ asal: e.target.value })} className="kolom" /></Kolom>}
          </Kartu>
          {d.api && <Kartu judul="Kurir yang ditawarkan" ket="Produk dengan layanan hari yang sama hanya memakai kurir sameday.">{KURIR.map((k) => baris(k.nama, "", d.kurir.includes(k.id), (b) => set({ kurir: b ? [...d.kurir, k.id] : d.kurir.filter((x) => x !== k.id) })))}</Kartu>}
        </div>
        <aside className="max-w-[340px]">
          <h2 className="mb-2.5 text-[16px]">Yang dilihat pembeli</h2>
          <div className="kartu px-4 py-[18px]"><strong className="font-judul text-[19px]">Pilih pengiriman</strong>
            {ongkir ? <div className="mt-3 grid gap-2">{[...KURIR.filter((k) => d.kurir.includes(k.id)), { id: "", nama: "Tanya admin dulu", lama: "Untuk rute atau kurir lain", tarif: 0 }].map((k) => <div key={k.id} className="flex items-center justify-between gap-2.5 rounded-xl border-[1.5px] border-tepi px-3 py-2.5 text-[15px]"><span><strong className="font-semibold">{k.nama}</strong><br /><span className="text-redup">{k.lama}</span></span>{k.tarif > 0 && <strong>{rupiah(k.tarif)}</strong>}</div>)}<p className="text-[14px] text-redup">Tarif contoh.</p></div>
              : <p className="mt-3 rounded-[14px] bg-adonan p-3.5 text-[15px]">Ongkir dikonfirmasi admin lewat WhatsApp.</p>}
          </div>
          <p className="mt-3.5 text-[15px] text-redup">{hidup && d.lacak ? "Tombol Lacak pesanan tampil di bagian bawah website." : "Tombol Lacak pesanan tidak tampil."}</p>
        </aside>
      </div>
    </>
  );
}

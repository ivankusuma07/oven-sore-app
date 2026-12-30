"use client";
import { Plus, QrCode, Trash2 } from "lucide-react";
import { useState } from "react";
import { type IsiPembayaran, simpanPembayaran, unggahFoto } from "@/lib/aksi-admin";
import { susunInfoBayar } from "@/lib/pesan";
import { Kartu, KepalaHalaman, Kolom, Saklar, Terkunci, useSimpan } from "./ui";

export function FormPembayaran({ awal, qris: qAwal, kunci, demo, toko, situs, tpl, riwayat }: { riwayat: { id: number; waktu: string; oleh: string; ringkasan: string }[]; awal: Omit<IsiPembayaran, "qris">; qris: { id: number; url: string } | null; kunci: boolean; demo: boolean; toko: string; situs: string; tpl: string }) {
  const [d, setD] = useState(awal);
  const [q, setQ] = useState(qAwal);
  const [pesan, setPesan] = useState("");
  const set = (x: Partial<typeof d>) => setD({ ...d, ...x });
  const isi = { ...d, qris: q?.id ?? null };
  const { tombol, galat } = useSimpan(isi, () => simpanPembayaran(isi));
  const uR = (i: number, x: Partial<IsiPembayaran["rekening"][number]>) => set({ rekening: d.rekening.map((r, j) => (j === i ? { ...r, ...x } : r)) });
  const bolehDp = !kunci || demo;
  const contoh = susunInfoBayar(tpl, { toko, nama: "Rina", nomor: "OS-0142", total: 562000, adaPreorder: true, situs }, { ...d, qrisAktif: d.qrisAktif && !!q, dpPersen: Number(d.dpPersen) || 0, batasJam: Number(d.batasJam) || 0 });
  return (
    <>
      <KepalaHalaman judul="Pembayaran">{bolehDp && tombol()}</KepalaHalaman>
      {galat}
      {kunci && <Terkunci>Rekening dan QRIS hanya bisa diubah oleh pemilik toko.</Terkunci>}
      <div className="grid items-start gap-[26px] xl:grid-cols-[1fr_360px]">
        <div className="grid min-w-0 gap-5">
          <Kartu judul="Rekening bank">
            <fieldset disabled={kunci} className="grid gap-3.5">
              {d.rekening.map((r, i) => (
                <div key={i} className="flex flex-wrap items-end gap-2.5">
                  <Kolom label="Bank" className="flex-[1_1_130px]"><input value={r.bank} onChange={(e) => uR(i, { bank: e.target.value })} className="kolom" /></Kolom>
                  <Kolom label="Nomor rekening" className="flex-[2_1_170px]"><input value={r.nomor} onChange={(e) => uR(i, { nomor: e.target.value })} className="kolom" /></Kolom>
                  <Kolom label="Atas nama" className="flex-[2_1_170px]"><input value={r.atasNama} onChange={(e) => uR(i, { atasNama: e.target.value })} className="kolom" /></Kolom>
                  {!kunci && <button type="button" aria-label={`Hapus rekening ${r.bank}`} onClick={() => set({ rekening: d.rekening.filter((_, j) => j !== i) })} className="tombol-garis"><Trash2 aria-hidden size={17} />Hapus</button>}
                </div>
              ))}
              {!kunci && <button type="button" onClick={() => set({ rekening: [...d.rekening, { bank: "", nomor: "", atasNama: "" }] })} className="tombol-garis justify-self-start"><Plus aria-hidden size={18} />Tambah rekening</button>}
            </fieldset>
          </Kartu>
          <Kartu judul="QRIS" ket="Gambarnya dikirim sebagai link di pesan." kanan={<Saklar on={d.qrisAktif} mati={kunci} label="Tampilkan QRIS" ubah={(qrisAktif) => set({ qrisAktif })} />}>
            {d.qrisAktif && (
              <div className="flex flex-wrap items-end gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {q && <img src={q.url} alt="QRIS toko" className="size-40 rounded-xl border border-garis object-contain" />}
                {!kunci && <label className="grid size-40 place-content-center justify-items-center gap-1.5 rounded-xl border-2 border-dashed border-[#b9a496] p-2 text-center text-[15px] font-semibold focus-within:border-daun"><QrCode aria-hidden />{q ? "Ganti gambar" : "Unggah gambar QRIS"}
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={async (e) => { const b = e.target.files?.[0]; e.target.value = ""; if (!b) return; const f = new FormData(); f.append("foto", b); f.append("alt", `QRIS ${toko}`); const h = await unggahFoto(f).catch(() => ({ ok: false as const, pesan: "Gambar gagal diunggah. Coba lagi." })); if (h.ok) { setQ(h.foto[0]); setPesan(""); } else setPesan(h.pesan); }} /></label>}
                {!q && <p className="text-[14px] text-redup">Link QRIS belum ikut terkirim sampai gambarnya ada.</p>}
                {pesan && <p role="alert" className="font-semibold text-beri">{pesan}</p>}
              </div>
            )}
          </Kartu>
          <Kartu judul="DP untuk pre-order" ket={d.dpAktif ? "Berlaku jika ada produk pre-order. Produk siap kirim dibayar penuh." : "Semua pesanan dibayar penuh."} kanan={<Saklar on={d.dpAktif} mati={!bolehDp} label="DP untuk pre-order" ubah={(dpAktif) => set({ dpAktif })} />}>
            <fieldset disabled={!bolehDp} className="grid gap-3.5 sm:grid-cols-2">
              {d.dpAktif && <Kolom label="Besar DP (%)"><input inputMode="numeric" value={d.dpPersen} onChange={(e) => set({ dpPersen: e.target.value })} className="kolom" /></Kolom>}
              <Kolom label="Batas waktu bayar (jam)"><input inputMode="numeric" value={d.batasJam} onChange={(e) => set({ batasJam: e.target.value })} className="kolom" /></Kolom>
            </fieldset>
          </Kartu>
          {!kunci && (
            <Kartu judul="Riwayat perubahan" ket="Setiap perubahan rekening dan QRIS tercatat di sini.">
              <ul className="[&>li]:border-t [&>li]:border-garis">
                {riwayat.map((r) => <li key={r.id} className="py-3 text-[15px]"><strong>{r.waktu}</strong> <span className="break-all text-redup">{r.oleh}</span><p className="mt-1 break-words whitespace-pre-line">{r.ringkasan}</p></li>)}
              </ul>
              {!riwayat.length && <p className="text-redup">Belum ada perubahan.</p>}
            </Kartu>
          )}
        </div>
        <aside><h2 className="mb-2.5 text-[16px]">Contoh pesan ke pembeli</h2><div className="rounded-[18px_18px_4px_18px] bg-[#e2f5e7] p-4 text-[15px] break-words whitespace-pre-line">{contoh}</div><p className="mt-3 text-[14px] text-redup">Kalimatnya bisa diubah di Template WhatsApp.</p></aside>
      </div>
    </>
  );
}

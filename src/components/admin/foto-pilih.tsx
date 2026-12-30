"use client";
import { ImagePlus, LoaderCircle, Star, X } from "lucide-react";
import { useState } from "react";
import { unggahFoto } from "@/lib/aksi-admin";
import type { FotoIsi } from "@/lib/jenis-seksi";

/** Unggah, urutkan, dan hapus foto. `ubah` menerima fungsi supaya ketikan lain tidak hilang selama foto diunggah. */
export function FotoPilih({ foto, ubah, alt, banyak, teks = "Unggah foto", pas }: { foto: FotoIsi[]; ubah: (f: (l: FotoIsi[]) => FotoIsi[]) => void; alt: string; banyak?: boolean; teks?: string; pas?: boolean }) {
  const [unggah, setUnggah] = useState(false);
  const [pesan, setPesan] = useState("");

  async function pilih(e: React.ChangeEvent<HTMLInputElement>) {
    const berkas = [...(e.target.files ?? [])];
    e.target.value = "";
    if (!berkas.length) return;
    setUnggah(true); setPesan("");
    // Satu per satu, supaya foto besar dari HP tidak melewati batas ukuran kiriman.
    for (const b of berkas) {
      const form = new FormData();
      form.append("foto", b); form.append("alt", alt);
      const h = await unggahFoto(form).catch(() => ({ ok: false as const, pesan: "Foto gagal diunggah. Coba lagi." }));
      if (h.ok) ubah((l) => (banyak ? [...l, ...h.foto] : h.foto));
      else { setPesan(h.pesan); break; }
    }
    setUnggah(false);
  }

  return (
    <div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-3">
        {foto.map((f, i) => (
          <div key={f.id}>
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.url} alt={`Foto ${i + 1}`} className={`aspect-square w-full rounded-xl ${pas ? "border border-garis object-contain" : "object-cover"}`} />
              <button type="button" aria-label={`Hapus foto ${i + 1}`} onClick={() => ubah((l) => l.filter((x) => x.id !== f.id))} className="absolute top-1 right-1 grid size-9 place-items-center rounded-full bg-tinta text-white"><X aria-hidden size={17} /></button>
            </div>
            {banyak && (i === 0 ? <span className="text-[14px] text-redup">Foto utama</span> : <button type="button" onClick={() => ubah((l) => [f, ...l.filter((x) => x.id !== f.id)])} className="flex min-h-9 items-center gap-1 text-[14px] font-semibold"><Star aria-hidden size={14} />Jadikan utama</button>)}
          </div>
        ))}
        <label className="grid aspect-square w-full max-w-[180px] place-content-center justify-items-center gap-1 rounded-xl border-2 border-dashed border-[#b9a496] p-2 text-center text-[15px] font-semibold focus-within:border-daun">
          {unggah ? <LoaderCircle aria-hidden className="animate-spin" /> : <ImagePlus aria-hidden />}{unggah ? "Mengunggah" : !banyak && foto.length ? "Ganti foto" : teks}
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple={banyak} disabled={unggah} onChange={pilih} className="sr-only" />
        </label>
      </div>
      {pesan && <p role="alert" className="mt-3 font-semibold text-beri">{pesan}</p>}
    </div>
  );
}

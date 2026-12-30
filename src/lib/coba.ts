import "server-only";
import { ValidationError } from "payload";
import { cms } from "./payload";
import { GagalSopan } from "./stok";

export type Hasil = { ok: true; id?: number } | { ok: false; pesan: string };

/** Menjalankan perubahan dari admin dan mengubah galat menjadi kalimat yang bisa dibaca pemilik toko. */
export async function coba(kerja: () => Promise<number | void>): Promise<Hasil> {
  try {
    const id = await kerja();
    return { ok: true, id: id ?? undefined };
  } catch (e) {
    if (e instanceof GagalSopan) return { ok: false, pesan: e.message };
    if (e instanceof ValidationError) return { ok: false, pesan: e.data.errors.map((x) => `${x.path}: ${x.message}`).join(" ") };
    if ((e as { isPublic?: boolean }).isPublic) return { ok: false, pesan: (e as Error).message };
    if ((e as { status?: number }).status === 403) return { ok: false, pesan: "Akunmu tidak punya izin untuk mengubah ini." };
    (await cms()).logger.error(e);
    return { ok: false, pesan: "Belum tersimpan karena ada gangguan. Coba lagi." };
  }
}

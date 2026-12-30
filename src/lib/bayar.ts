import "server-only";
import { pembayaran } from "./katalog";
import type { AturanBayar } from "./pesan";

export async function aturanBayar(): Promise<AturanBayar> {
  const b = await pembayaran();
  return {
    rekening: (b.rekening ?? []).map(({ bank, nomor, atasNama }) => ({ bank, nomor, atasNama })),
    qrisAktif: !!b.qrisAktif && !!b.qris, dpAktif: !!b.dpAktif, dpPersen: b.dpPersen ?? 50, batasJam: b.batasJam ?? 24,
  };
}

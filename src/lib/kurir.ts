// Tarif dan status contoh untuk website demo. Website customer tidak memakai angka ini:
// tanpa mode demo, ongkir selalu "dikonfirmasi admin" sampai koneksi api.co.id dipasang (fase 2).
export const KURIR = [
  { id: "sicepat-reg", nama: "SiCepat Regular", lama: "2 sampai 3 hari", tarif: 10000, sameday: false },
  { id: "jne-reg", nama: "JNE REG", lama: "2 sampai 3 hari", tarif: 11000, sameday: false },
  { id: "anteraja-sameday", nama: "AnterAja Same Day", lama: "Hari yang sama", tarif: 22000, sameday: true },
  { id: "paxel-sameday", nama: "Paxel Sameday", lama: "Hari yang sama", tarif: 25000, sameday: true },
  { id: "ninja-std", nama: "Ninja Xpress Standard", lama: "2 sampai 3 hari", tarif: 12000, sameday: false },
] as const;
export type Kurir = { id: string; nama: string; lama: string; tarif: number; sameday: boolean };

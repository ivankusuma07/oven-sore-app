// Penyusun pesan WhatsApp. Dipakai di server dan browser, jadi tidak boleh mengimpor apa pun.
export type ItemPesan = {
  nama: string;
  varian?: string;
  catatan?: string;
  jumlah: number;
  satuan: string;
  harga: number;
  url: string;
};

export const rupiah = (n: number) => "Rp" + n.toLocaleString("id-ID");

/** 0812-3456-7890, 62812..., dan +62 812... menjadi 62812... */
export const nomorWa = (s: string) => s.replace(/\D/g, "").replace(/^0+/, "62");

export function waValid(s: string) {
  return /^(\+?62|0)[\s-]*8[\d\s-]*$/.test(s.trim()) && /^628\d{7,11}$/.test(nomorWa(s));
}

/** Baris yang semua variabelnya kosong ikut dihapus. */
export function isiTemplate(tpl: string, data: Record<string, string>) {
  return tpl
    .split("\n")
    .filter((baris) => {
      const v = [...baris.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
      return v.length === 0 || v.some((k) => data[k] !== "");
    })
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/\{(\w+)\}/g, (utuh, k) => data[k] ?? utuh);
}

export function susunItem(tplItem: string, items: ItemPesan[]) {
  return items
    .map((i, n) =>
      isiTemplate(tplItem, {
        no: String(n + 1),
        nama_produk: i.nama,
        varian: i.varian ?? "",
        catatan: i.catatan ?? "",
        jumlah: String(i.jumlah),
        satuan: i.satuan,
        harga: rupiah(i.harga),
        subtotal: rupiah(i.jumlah * i.harga),
        link: i.url,
      }),
    )
    .join("\n\n");
}

/** Tanpa nomor, WhatsApp meminta pengguna memilih kontak sendiri. */
export const linkWa = (nomor: string, teks: string) =>
  `https://wa.me/${nomorWa(nomor)}?text=${encodeURIComponent(teks)}`;

export type InfoPesanan = {
  nama_toko: string;
  nama_pembeli: string;
  no_order: string;
  tanggal: string;
  pengiriman: string;
  alamat: string;
  ongkir: string;
};

export function susunPesanan(
  tpl: { pesan: string; item: string },
  items: ItemPesan[],
  info: InfoPesanan,
  ongkir = 0,
) {
  const total = items.reduce((t, i) => t + i.jumlah * i.harga, ongkir);
  return isiTemplate(tpl.pesan, {
    ...info,
    daftar_item: susunItem(tpl.item, items),
    total: rupiah(total),
    nama_produk: items.map((i) => i.nama).join(", "),
  });
}

export type AturanBayar = {
  rekening: { bank: string; nomor: string; atasNama: string }[];
  qrisAktif: boolean;
  dpAktif: boolean;
  dpPersen: number;
  batasJam: number;
};

export function hitungBayar(total: number, adaPreorder: boolean, a: AturanBayar) {
  const dp = a.dpAktif && adaPreorder && a.dpPersen > 0 && a.dpPersen < 100;
  return {
    jenis: dp ? `DP ${a.dpPersen}%` : "Pembayaran penuh",
    jumlah: dp ? Math.ceil((total * a.dpPersen) / 100) : total,
  };
}

export function susunInfoBayar(
  tpl: string,
  o: { toko: string; nama: string; nomor: string; total: number; adaPreorder: boolean; situs: string },
  a: AturanBayar,
) {
  const b = hitungBayar(o.total, o.adaPreorder, a);
  return isiTemplate(tpl, {
    nama_toko: o.toko,
    nama_pembeli: o.nama,
    no_order: o.nomor,
    total: rupiah(o.total),
    jenis_bayar: b.jenis,
    jumlah_bayar: rupiah(b.jumlah),
    rekening: a.rekening
      .filter((r) => r.nomor)
      .map((r) => `${r.bank} ${r.nomor} a.n. ${r.atasNama}`)
      .join("\n"),
    link_qris: a.qrisAktif ? `${o.situs}/qris` : "",
    batas_bayar: String(a.batasJam),
  });
}

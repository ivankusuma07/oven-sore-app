import { FormTampilan } from "@/components/admin/form-tampilan";
import { fotoDari, tampilan, toko } from "@/lib/katalog";

export const metadata = { title: "Tampilan website" };
export default async function Halaman() {
  const [v, t] = await Promise.all([tampilan(), toko()]);
  return <FormTampilan toko={t.nama} seksi={(v.seksi ?? []).map((s, i) => ({ k: s.id ?? `s${i}`, id: s.id ?? undefined, jenis: s.jenis, judul: s.judul ?? "", isi: s.isi ?? "", tampil: s.tampil !== false, foto: fotoDari(s.foto?.[0])?.sedang ?? "" }))}
    menu={(v.menuHeader ?? []).map((m, i) => ({ k: `m${i}`, label: m.label, tujuan: m.tujuan, tampil: m.tampil !== false }))} />;
}

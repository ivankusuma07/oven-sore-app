import type { Foto } from "@/lib/katalog";

/** Tiga ukuran foto sudah dibuat saat diunggah, jadi browser tinggal memilih. */
export function Gambar({ foto, sizes, className, utama, alt }: { foto: Foto | null | undefined; sizes: string; className?: string; utama?: boolean; alt?: string }) {
  if (!foto) return <div aria-hidden className={`bg-adonan ${className ?? ""}`} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={foto.sedang} srcSet={`${foto.kecil} 240w, ${foto.sedang} 720w, ${foto.besar} ${Math.max(721, Math.min(1600, foto.lebar))}w`}
      sizes={sizes} alt={alt ?? foto.alt} className={className}
      loading={utama ? "eager" : "lazy"} fetchPriority={utama ? "high" : undefined} decoding="async"
    />
  );
}

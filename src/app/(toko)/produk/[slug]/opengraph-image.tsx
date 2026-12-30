import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { hargaMulai, labelSiap } from "@/components/toko/kartu-produk";
import { semuaProduk, toko } from "@/lib/katalog";

export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";
export const dynamic = "force-dynamic";

async function fotoJpg(url?: string) {
  if (!url) return null;
  try {
    const r = await fetch(new URL(url, `http://127.0.0.1:${process.env.PORT || 3000}`));
    if (!r.ok) return null;
    const b = await sharp(Buffer.from(await r.arrayBuffer())).resize(630, 630, { fit: "cover" }).jpeg({ quality: 85 }).toBuffer();
    return `data:image/jpeg;base64,${b.toString("base64")}`;
  } catch { return null; }
}

export default async function Gambar({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [semua, t, font] = await Promise.all([semuaProduk(), toko(), readFile(path.join(process.cwd(), "src/assets/Gabarito-Bold.ttf"))]);
  const p = semua.find((x) => x.slug === slug);
  if (!p) return new Response("Tidak ada", { status: 404 });
  const foto = await fotoJpg(p.foto[0]?.sedang);
  const png = await new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: t.warnaUtama || "#e2a964", color: "#2b1810", fontFamily: "Gabarito" }}>
        {foto && <img src={foto} width={630} height={630} alt="" />}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, padding: "52px 48px" }}>
          <div style={{ display: "flex", fontSize: 36 }}>{t.nama}</div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
            <div style={{ display: "flex", fontSize: p.nama.length > 16 ? 62 : 78, lineHeight: 1.02 }}>{p.nama}</div>
            <div style={{ display: "flex", fontSize: 38, marginTop: 22 }}>{hargaMulai(p)}</div>
          </div>
          <div style={{ display: "flex", alignSelf: "flex-start", fontSize: 32, padding: "10px 26px", borderRadius: 99, background: "#2b1810", color: "#fff" }}>{labelSiap(p)}</div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Gabarito", data: font, weight: 700 }] },
  ).arrayBuffer();
  // WhatsApp menolak gambar di atas 600 KB, jadi PNG diubah ke JPG.
  const jpg = await sharp(Buffer.from(png)).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpg), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=600" } });
}

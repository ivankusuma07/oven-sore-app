import type { MetadataRoute } from "next";
import { SITUS } from "@/lib/demo";
import { semuaKategori, semuaProduk } from "@/lib/katalog";
import { cms } from "@/lib/payload";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [p, k, h] = await Promise.all([semuaProduk(), semuaKategori(), (await cms()).find({ collection: "halaman", where: { status: { equals: "terbit" } }, pagination: false, depth: 0 })]);
  return ["", "/katalog", ...k.map((x) => `/kategori/${x.slug}`), ...p.map((x) => `/produk/${x.slug}`), ...h.docs.map((x) => `/${x.slug}`)].map((x) => ({ url: SITUS + x }));
}

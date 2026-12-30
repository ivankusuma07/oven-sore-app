import type { MetadataRoute } from "next";
import { SITUS } from "@/lib/demo";
export const dynamic = "force-dynamic";
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: ["/", "/api/media/file/"], disallow: ["/admin", "/cms", "/api/"] }, sitemap: `${SITUS}/sitemap.xml` };
}

import config from "@payload-config";
import { REST_GET } from "@payloadcms/next/routes";

type Args = { params: Promise<{ slug: string[] }> };
const ambil = REST_GET(config);

/** Hanya file foto yang dilayani. Admin memakai server action, jadi REST API Payload lainnya ditutup. */
export async function GET(req: Request, args: Args) {
  const { slug } = await args.params;
  if (slug.length !== 3 || slug[0] !== "media" || slug[1] !== "file") return new Response("Not found", { status: 404 });
  return ambil(req, args);
}

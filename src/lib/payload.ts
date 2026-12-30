import "server-only";
import config from "@payload-config";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getPayload } from "payload";
import { cache } from "react";

export const cms = () => getPayload({ config });

export const pengguna = cache(async () => {
  const { user } = await (await cms()).auth({ headers: await headers() });
  return user;
});

export async function wajibMasuk() {
  const u = await pengguna();
  if (!u) redirect("/admin/masuk");
  return u;
}

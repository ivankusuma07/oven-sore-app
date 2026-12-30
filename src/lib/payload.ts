import "server-only";
import config from "@payload-config";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getPayload } from "payload";
import { cache } from "react";
import { pemilikAsli, pemilikAtauDemo } from "@/collections/akses";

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

/** Untuk halaman yang hanya boleh dibuka pemilik. Akun demo berperan pemilik, jadi boleh mencobanya. */
export async function wajibPeranPemilik() {
  const u = await wajibMasuk();
  if (!pemilikAtauDemo(u)) notFound();
  return u;
}

export async function wajibPemilikAsli() {
  const u = await wajibMasuk();
  if (!pemilikAsli(u)) notFound();
  return u;
}

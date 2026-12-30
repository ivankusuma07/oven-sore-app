import type { Payload } from "payload";

export async function buatPemilik(p: Payload) {
  const ada = await p.count({ collection: "pengguna", where: { and: [{ peran: { equals: "pemilik" } }, { demo: { not_equals: true } }] } });
  if (ada.totalDocs) return;
  const email = process.env.ADMIN_EMAIL, password = process.env.ADMIN_PASSWORD;
  if (!email || !password) throw new Error("Isi ADMIN_EMAIL dan ADMIN_PASSWORD untuk membuat akun pemilik pertama.");
  await p.create({ collection: "pengguna", data: { nama: "Pemilik", email, password, peran: "pemilik" } });
  p.logger.info("Akun pemilik dibuat");
}

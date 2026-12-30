import type { Access, FieldAccess } from "payload";

type U = { peran?: string | null; demo?: boolean | null } | null | undefined;

export const bolehMasuk = (u: U) => !!u;
/** Pemilik asli. Akun demo berperan pemilik, tetapi tidak boleh menyentuh data yang dikunci. */
export const pemilikAsli = (u: U) => u?.peran === "pemilik" && !u.demo;
export const pemilikAtauDemo = (u: U) => u?.peran === "pemilik";

export const masuk: Access = ({ req }) => bolehMasuk(req.user as U);
export const pemilik: Access = ({ req }) => pemilikAsli(req.user as U);
export const pemilikDemo: Access = ({ req }) => pemilikAtauDemo(req.user as U);
export const kolomPemilik: FieldAccess = ({ req }) => pemilikAsli(req.user as U);
export const semua: Access = () => true;
/** Hanya lewat kode server, supaya aturan stok dan harga tidak bisa dilewati. */
export const hanyaServer: Access = () => false;

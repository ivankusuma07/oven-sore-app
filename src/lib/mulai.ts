import config from "@payload-config";
import { getPayload } from "payload";
import { isiContoh } from "../seed/data";
import { buatPemilik } from "../seed/pemilik";
import { MODE_DEMO } from "./demo";
import { jadwalkanReset } from "./reset-demo";

/** Dijalankan sekali saat server menyala: migrasi (lewat getPayload), akun pemilik, lalu data demo. */
export async function siapkan() {
  const p = await getPayload({ config });
  // Tanpa pengguna, /cms membuka formulir "buat pengguna pertama" untuk siapa saja.
  await buatPemilik(p);
  if (!MODE_DEMO) return;
  if (!(await p.count({ collection: "produk" })).totalDocs) await isiContoh(p);
  jadwalkanReset();
}

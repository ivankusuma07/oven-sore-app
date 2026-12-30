import config from "@payload-config";
import { getPayload } from "payload";
import { hapusContoh, isiContoh } from "./data";
import { buatPemilik } from "./pemilik";

const p = await getPayload({ config });
const { totalDocs } = await p.count({ collection: "produk" });
if (totalDocs && !process.argv.includes("--ulang") && process.env.SEED_ULANG !== "ya") {
  console.log(`Sudah ada ${totalDocs} produk. Jalankan dengan SEED_ULANG=ya untuk MENGHAPUS semua data dan mengisinya lagi.`);
  process.exit(0);
}
await hapusContoh(p);
await isiContoh(p);

await buatPemilik(p);
console.log("Data contoh sudah terisi.");
process.exit(0);

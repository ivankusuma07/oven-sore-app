import config from "@payload-config";
import { getPayload } from "payload";
import { hapusContoh, isiContoh } from "../seed/data";

const g = globalThis as unknown as { resetDemo?: NodeJS.Timeout };

/** Data demo kembali ke data contoh setiap pukul 03.00 WIB (20.00 UTC). */
export function jadwalkanReset() {
  clearTimeout(g.resetDemo);
  const kini = new Date();
  const nanti = new Date(kini);
  nanti.setUTCHours(20, 0, 0, 0);
  if (nanti <= kini) nanti.setUTCDate(nanti.getUTCDate() + 1);
  g.resetDemo = setTimeout(async () => {
    try {
      const p = await getPayload({ config });
      await hapusContoh(p);
      await isiContoh(p);
      p.logger.info("Data demo dikembalikan ke data contoh");
    } catch (e) {
      console.error("Reset demo gagal", e);
    } finally {
      jadwalkanReset();
    }
  }, nanti.getTime() - kini.getTime());
  g.resetDemo.unref?.();
}

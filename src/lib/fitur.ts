import "server-only";
import { cache } from "react";
import { MODE_DEMO } from "./demo";
import { KURIR, type Kurir } from "./kurir";
import { cms } from "./payload";

export const fitur = cache(async () => {
  const g = await (await cms()).findGlobal({ slug: "pengiriman" });
  const aktif = Array.isArray(g.kurir) ? (g.kurir as string[]) : [];
  const hidup = MODE_DEMO && !!g.api;
  return {
    lacak: hidup && !!g.lacak,
    kurir: hidup && g.ongkir ? KURIR.filter((k) => aktif.includes(k.id)).map((k): Kurir => ({ ...k })) : [],
  };
});

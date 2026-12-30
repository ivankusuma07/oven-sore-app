import type { NextRequest } from "next/server";
import { waLokal } from "@/lib/invoice";
import { templateWa, toko } from "@/lib/katalog";
import { laporanPdf } from "@/lib/laporan-berkas";
import { ambilLaporan } from "@/lib/laporan-data";
import { kirimBerkas } from "@/lib/pdf";

export async function GET(req: NextRequest) {
  const [{ w, kini }, t, tpl] = await Promise.all([ambilLaporan(Object.fromEntries(req.nextUrl.searchParams)), toko(), templateWa()]);
  return kirimBerkas(await laporanPdf(kini, w, t, waLokal(tpl.nomor)), "application/pdf", `laporan-${w.dari}-${w.sampai}.pdf`, true);
}

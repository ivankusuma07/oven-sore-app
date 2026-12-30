import type { NextRequest } from "next/server";
import { toko } from "@/lib/katalog";
import { laporanXlsx } from "@/lib/laporan-berkas";
import { ambilLaporan } from "@/lib/laporan-data";
import { kirimBerkas } from "@/lib/pdf";

export async function GET(req: NextRequest) {
  const [{ w, kini }, t] = await Promise.all([ambilLaporan(Object.fromEntries(req.nextUrl.searchParams)), toko()]);
  return kirimBerkas(await laporanXlsx(kini, w, t), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", `laporan-${w.dari}-${w.sampai}.xlsx`, true);
}

"use client";
import { useSyncExternalStore } from "react";
import type { ItemKeranjang } from "./order";

const KUNCI = "ovensore.keranjang";
const KOSONG: ItemKeranjang[] = [];
let cache: ItemKeranjang[] | null = null;
const pendengar = new Set<() => void>();

function baca(): ItemKeranjang[] {
  if (cache) return cache;
  try {
    const x = JSON.parse(localStorage.getItem(KUNCI) || "[]");
    cache = Array.isArray(x) ? x.filter((i) => Number.isInteger(i?.varianId) && Number.isInteger(i?.jumlah) && Array.isArray(i?.pilihan) && typeof i?.catatan === "string") : [];
  } catch {
    cache = [];
  }
  return cache;
}
export function tulisKeranjang(x: ItemKeranjang[]) {
  cache = x;
  try { localStorage.setItem(KUNCI, JSON.stringify(x)); } catch { /* mode privat: keranjang hanya hidup selama halaman terbuka */ }
  pendengar.forEach((f) => f());
}
function langgan(f: () => void) {
  const lain = (e: StorageEvent) => { if (e.key === KUNCI) { cache = null; f(); } };
  pendengar.add(f);
  window.addEventListener("storage", lain);
  return () => { pendengar.delete(f); window.removeEventListener("storage", lain); };
}

export const useKeranjang = () => useSyncExternalStore(langgan, baca, () => KOSONG);
/** false saat render di server, supaya keranjang kosong tidak berkedip sebelum data terbaca. */
export const useSiap = () => useSyncExternalStore(() => () => {}, () => true, () => false);

const sama = (a: ItemKeranjang, b: ItemKeranjang) =>
  a.varianId === b.varianId && a.catatan === b.catatan && a.pilihan.join("|") === b.pilihan.join("|");

export function tambahKeranjang(item: ItemKeranjang) {
  const l = baca();
  tulisKeranjang(l.some((x) => sama(x, item)) ? l.map((x) => (sama(x, item) ? { ...x, jumlah: x.jumlah + item.jumlah } : x)) : [...l, item]);
}

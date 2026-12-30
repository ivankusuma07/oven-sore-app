export const STATUS_PESANAN = [
  ["baru", "Baru", "bg-[#f6dfe2] text-[#8f2438]"], ["dihubungi", "Dihubungi", "bg-madu"], ["dibayar", "Dibayar", "bg-[#d8f0df] text-[#0b4d2d]"],
  ["dikirim", "Dikirim", "bg-[#f3e7dd]"], ["selesai", "Selesai", "bg-[#e9e2dc] text-[#4e3b30]"], ["batal", "Batal", "border border-garis text-redup"],
] as const;
export const LencanaStatus = (s: string) => STATUS_PESANAN.find((x) => x[0] === s) ?? STATUS_PESANAN[0];

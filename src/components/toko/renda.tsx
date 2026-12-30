import type { ReactNode } from "react";

// Lingkaran bertepi renda, seperti alas kertas di bawah kue.
const JALUR = (() => {
  const n = 16, R = 41.8, t = (i: number) => [50 + R * Math.cos((i / n) * 2 * Math.PI), 50 + R * Math.sin((i / n) * 2 * Math.PI)].map((x) => x.toFixed(2)).join(" ");
  const r = (R * Math.sin(Math.PI / n)).toFixed(2);
  return `M${t(0)}` + Array.from({ length: n }, (_, i) => `A${r} ${r} 0 0 1 ${t(i + 1)}`).join("") + "Z";
})();
const TOPENG = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='${JALUR}'/></svg>`)}")`;

export function BundarRenda({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return (
    <div className={`overflow-hidden ${className}`} style={{ maskImage: TOPENG, maskSize: "100% 100%", WebkitMaskImage: TOPENG, WebkitMaskSize: "100% 100%" }}>
      {children}
    </div>
  );
}
export const TepiRenda = ({ warna }: { warna: string }) => <div aria-hidden className="renda" style={{ "--renda": warna } as React.CSSProperties} />;

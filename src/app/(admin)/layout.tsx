import type { Metadata } from "next";
import type { ReactNode } from "react";
import "../tema.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { default: "Admin", template: "%s | Admin" }, robots: { index: false, follow: false } };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="id"><body className="admin">{children}</body></html>;
}

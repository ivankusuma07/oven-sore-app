"use client";
import { LogIn } from "lucide-react";
import { useActionState } from "react";
import { masukAdmin } from "@/lib/aksi-admin";

export function FormMasuk() {
  const [galat, aksi, tunggu] = useActionState(masukAdmin, "");
  return (
    <form action={aksi} className="flex flex-col gap-3.5">
      <label className="grid gap-1.5 text-[14px] font-semibold">Email<input name="email" type="email" autoComplete="username" required className="kolom" /></label>
      <label className="grid gap-1.5 text-[14px] font-semibold">Kata sandi<input name="sandi" type="password" autoComplete="current-password" required className="kolom" /></label>
      {galat && <p role="alert" className="text-[15px] font-semibold text-beri">{galat}</p>}
      <button disabled={tunggu} className="tombol"><LogIn aria-hidden size={19} />Masuk</button>
    </form>
  );
}

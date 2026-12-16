"use client";

import { signOut } from "next-auth/react";

export function BotaoSair() {
  return (
    <button className="btn border-white/40 bg-white/10" onClick={() => signOut({ callbackUrl: "/login" })}>
      Sair
    </button>
  );
}

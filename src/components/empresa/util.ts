import { useEffect, useState } from "react";

/** Mensagem de erro para mostrar ao usuario (api() ja traz o texto do servidor). */
export const msgErro = (e: unknown) => (e instanceof Error ? e.message : "Não foi possível concluir agora. Tente de novo.");

/** true so depois da montagem no navegador (QR precisa de window). */
export function useMontado() {
  const [montado, setMontado] = useState(false);
  useEffect(() => setMontado(true), []);
  return montado;
}

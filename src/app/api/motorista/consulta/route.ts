import { responder } from "@/lib/sessao";
import { consultarMotorista } from "@/lib/motorista-servidor";

/** POST { cpf, placa, empresa? } -> comprovante do motorista. Sem login. */
export function POST(req: Request) {
  return responder(async () => consultarMotorista(req, await req.json().catch(() => ({}))));
}

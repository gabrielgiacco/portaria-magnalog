"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useEquipe } from "@/components/EquipeProvider";
import { Folha } from "@/components/ui/Folha";
import { QrCode, linkMotorista } from "@/components/ui/QrCode";
import { useToast } from "@/components/ui/Toast";
import { Comprovante } from "@/components/registro/Comprovante";
import { ExcluirConfirma, LiberarForm, SaidaForm } from "@/components/registro/Formularios";
import { RetiradaForm } from "@/components/registro/Retirada";
import { FotosRegistro } from "@/components/fotos/FotosRegistro";
import { api } from "@/lib/api";
import { cpfF } from "@/lib/cpf";
import { fD, fT } from "@/lib/formato";
import { guardada, placasGuardadas, podeRetirar, podeSair, type RegistroDTO } from "@/lib/registro-tipos";

export type ModoDetalhe = "detalhe" | "liberar" | "saida" | "retirada" | "excluir" | "qr";

/**
 * Folha de um registro: comprovante, todos os dados e as acoes que a funcao
 * de quem esta usando permite. Pátio e Histórico abrem esta mesma folha.
 *   <DetalheRegistro r={sel} modo="liberar" onFechar={...} onMudou={recarregar} />
 */
export function DetalheRegistro({
  r,
  modo: modoInicial = "detalhe",
  onFechar,
  onMudou,
}: {
  r: RegistroDTO | null;
  modo?: ModoDetalhe;
  onFechar: () => void;
  onMudou: () => void;
}) {
  return (
    <Folha aberta={!!r} onFechar={onFechar}>
      {r && <Conteudo key={r.id + modoInicial} r={r} modoInicial={modoInicial} onFechar={onFechar} onMudou={onMudou} />}
    </Folha>
  );
}

function Conteudo({ r, modoInicial, onFechar, onMudou }: { r: RegistroDTO; modoInicial: ModoDetalhe; onFechar: () => void; onMudou: () => void }) {
  const { empresaDe, ehEscritorio } = useEquipe();
  const toast = useToast();
  const router = useRouter();
  const [modo, setModo] = useState<ModoDetalhe>(modoInicial);
  const [ocupado, setOcupado] = useState(false);

  const feito = (_n: RegistroDTO | null, aviso: string) => {
    toast(aviso);
    onMudou();
    onFechar();
  };

  if (modo === "liberar") return <LiberarForm r={r} onFeito={feito} />;
  if (modo === "saida") return <SaidaForm r={r} onFeito={feito} />;
  if (modo === "retirada") return <RetiradaForm r={r} onFeito={feito} />;
  if (modo === "excluir") return <ExcluirConfirma r={r} onFeito={feito} onCancelar={() => setModo("detalhe")} />;
  if (modo === "qr") {
    return (
      <>
        <h2 className="text-[26px]">Comprovante do motorista</h2>
        <p className="text-mu">O motorista lê o QR e entra com CPF e placa. Ele só consulta, não altera nada.</p>
        <QrCode texto={linkMotorista()} />
      </>
    );
  }

  async function desfazer() {
    setOcupado(true);
    try {
      await api(`/api/registros/${r.id}/liberar`, { method: "DELETE" });
      feito(null, "Liberação desfeita.");
    } catch (x) {
      toast((x as Error).message);
      setOcupado(false);
    }
  }

  // Regras da empresa do caminhao (o porteiro pode atender varias)
  const empresa = empresaDe(r.empresaId);
  const exige = empresa.exigeLiberacao;
  // Caminhao inteiro ainda dentro (PATIO/LIBERADO) x carreta guardada depois que o cavalo saiu.
  const caminhao = r.status === "PATIO" || r.status === "LIBERADO";
  const carreta = guardada(r);
  const pode = podeSair(r, exige);
  const podeRet = podeRetirar(r, exige);
  const quando = (em: string | null) => (em ? `${fD(em)} às ${fT(em)}` : "");
  const kv = [
    ["Carreta", r.carreta],
    ["Bitrem", r.bitrem],
    ["CPF", cpfF(r.cpf)],
    ["RG", r.rg],
    ["CNH", r.cnh],
    ["Telefone", r.telefone],
    ["Ajudante 1", [r.aj1, r.aj1rg && `RG ${r.aj1rg}`].filter(Boolean).join(" · ")],
    ["Ajudante 2", [r.aj2, r.aj2rg && `RG ${r.aj2rg}`].filter(Boolean).join(" · ")],
    ["Agendamento", r.agendamento],
    ["Senha", r.senha],
    ["Lacres", r.lacres === "com" ? `Com lacres${r.lacresEnt ? ` · ${r.lacresEnt}` : ""}` : r.lacres === "sem" ? "Sem lacres" : ""],
    ["Lacres na saída", r.lacresSai],
    ["Observações", r.obs],
    ["Obs. da saída", r.obsSai],
    ["Registrado por", r.regPor],
    ["Saída registrada por", r.saidaPor],
    ["Carreta que ficou no pátio", placasGuardadas(r).join(" e ")],
    ["Retirada liberada por", r.libRetPor && `${r.libRetPor} em ${quando(r.libRetEm)}${r.libRetObs ? ` · ${r.libRetObs}` : ""}`],
    ["Carreta retirada em", quando(r.retiradaEm)],
    ["Cavalo da retirada", r.retiradaCavalo],
    ["Motorista da retirada", r.retiradaMotorista],
    ["Lacres na retirada", r.retiradaLacres],
    ["Obs. da retirada", r.retiradaObs],
    ["Retirada registrada por", r.retiradaPor],
    ["Editado por", r.editadoPor && r.editadoEm && `${r.editadoPor} em ${fD(r.editadoEm)} ${fT(r.editadoEm)}`],
    ["Ciência das regras", r.ciencia ? `Confirmada pelo motorista em ${fD(r.ciencia)} às ${fT(r.ciencia)}` : "Ainda não confirmada"],
  ].filter((x): x is [string, string] => !!x[1]);

  return (
    <>
      <Comprovante r={r} empresa={empresa.nome} exigeLiberacao={empresa.exigeLiberacao} />
      <dl className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))] gap-x-4 gap-y-[10px]">
        {kv.map(([k, v]) => (
          <div key={k}>
            <dt className="text-[13px] text-mu">{k}</dt>
            <dd className="m-0 break-words font-medium">{v}</dd>
          </div>
        ))}
      </dl>
      <FotosRegistro registroId={r.id} />
      <div className="mt-4 flex flex-wrap gap-[10px] [&>.btn]:flex-[1_1_150px]">
        {caminhao && !pode && (ehEscritorio
          ? <button className="btn btn-k" onClick={() => setModo("liberar")}>Liberar saída</button>
          : <button className="btn btn-o" disabled>Aguardando liberação</button>)}
        {caminhao && pode && <button className="btn btn-o" onClick={() => setModo("saida")}>Registrar saída</button>}
        {carreta && !podeRet && (ehEscritorio
          ? <button className="btn btn-k" onClick={() => setModo("liberar")}>Liberar retirada da carreta</button>
          : <button className="btn btn-o" disabled>Carreta aguardando liberação</button>)}
        {carreta && podeRet && <button className="btn btn-o" onClick={() => setModo("retirada")}>Registrar retirada da carreta</button>}
        {(r.status === "LIBERADO" || r.status === "CARRETA_LIBERADA") && ehEscritorio && (
          <button className="btn btn-g" onClick={desfazer} disabled={ocupado}>Desfazer liberação</button>
        )}
        <button className="btn btn-g" onClick={() => setModo("qr")}>QR do motorista</button>
        <button className="btn btn-g" onClick={() => router.push(`/entrada?editar=${r.id}`)}>Editar</button>
        {ehEscritorio && <button className="btn btn-r" onClick={() => setModo("excluir")}>Excluir</button>}
      </div>
    </>
  );
}

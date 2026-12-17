import { cpfF } from "@/lib/cpf";
import { fD } from "@/lib/formato";
import type { MotoristaConhecido } from "@/lib/placa-conhecida";

/**
 * Motoristas que ja entraram com a placa digitada. O porteiro toca em quem
 * esta no caminhao, ou em "Outro motorista" para cadastrar um novo (ele passa
 * a aparecer aqui na proxima vez, ao salvar a entrada).
 */
export function EscolhaMotorista({
  motoristas,
  escolhido,
  onEscolher,
}: {
  motoristas: MotoristaConhecido[];
  escolhido: string | null;
  onEscolher: (m: MotoristaConhecido | null) => void;
}) {
  if (!motoristas.length) return null;
  const varios = motoristas.length > 1;
  // Um so motorista conhecido: uma linha, ja preenchido, com a troca ao lado
  if (!varios) {
    const m = motoristas[0];
    const outro = escolhido === "outro";
    return (
      <div className="flex items-center justify-between gap-2 rounded-[10px] bg-orb px-3 py-[6px] text-sm">
        <span className="min-w-0">
          {outro ? "Novo motorista para esta placa" : <>Motorista conhecido: <b>{m.motorista}</b></>}
        </span>
        <button type="button" className="btn btn-g min-h-[36px] flex-none px-3 py-1 text-sm" onClick={() => onEscolher(outro ? m : null)}>
          {outro ? `Usar ${m.motorista.split(" ")[0]}` : "Outro motorista"}
        </button>
      </div>
    );
  }
  return (
    <div className="grid gap-[6px] rounded-[12px] bg-orb p-2">
      <p className="text-sm font-semibold">
        {escolhido ? "Motoristas dessa placa" : "Essa placa já veio com motoristas diferentes. Toque em quem está no caminhão:"}
      </p>
      {motoristas.map((m) => (
        <BotaoMotorista key={m.cpf} ativo={escolhido === m.cpf} onClick={() => onEscolher(m)}>
          <b className="block">{m.motorista}</b>
          <span className="text-sm opacity-80">
            CPF {cpfF(m.cpf)} · {m.agregado ? "Agregado" : m.ultima ? `última vez ${fD(m.ultima)}` : ""}
          </span>
        </BotaoMotorista>
      ))}
      <BotaoMotorista ativo={escolhido === "outro"} onClick={() => onEscolher(null)}>
        <b>+ Outro motorista</b>
      </BotaoMotorista>
    </div>
  );
}

function BotaoMotorista({ ativo, onClick, children }: { ativo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={ativo}
      onClick={onClick}
      className={`min-h-[44px] rounded-[10px] border px-3 py-[6px] text-left ${
        ativo ? "border-or bg-or text-white" : "border-ln bg-bg text-ink"
      }`}
    >
      {children}
    </button>
  );
}

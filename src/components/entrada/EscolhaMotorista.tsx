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
  return (
    <div className="grid gap-2 rounded-[12px] bg-orb p-3">
      <p className="text-sm font-semibold">
        {varios
          ? escolhido
            ? "Motoristas dessa placa"
            : "Essa placa já veio com motoristas diferentes. Toque em quem está no caminhão:"
          : "Motorista que já entrou com essa placa (dados preenchidos, só confira):"}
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
      className={`min-h-[52px] rounded-[10px] border px-3 py-2 text-left ${
        ativo ? "border-or bg-or text-white" : "border-ln bg-bg text-ink"
      }`}
    >
      {children}
    </button>
  );
}

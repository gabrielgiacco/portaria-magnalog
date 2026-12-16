"use client";

/** Botoes em pilula, um escolhido por vez (Descarga/Coleta, Hoje/7 dias...). */
export function Segmentado<T extends string>({
  opcoes,
  valor,
  onChange,
  compacto = false,
  rotulo,
}: {
  opcoes: { valor: T; rotulo: string }[];
  valor: T | "";
  onChange: (v: T) => void;
  compacto?: boolean;
  rotulo?: string;
}) {
  return (
    <div className="flex flex-wrap gap-[6px]" role="group" aria-label={rotulo}>
      {opcoes.map((o) => (
        <button
          key={o.valor}
          type="button"
          aria-pressed={valor === o.valor}
          onClick={() => onChange(o.valor)}
          className={`rounded-full border-[1.5px] font-semibold ${compacto ? "min-h-[40px] flex-none px-[14px] py-1 text-[15px]" : "min-h-[44px] flex-auto px-[14px] py-2"} ${
            valor === o.valor ? "border-ink bg-ink text-bg" : "border-ln bg-bg"
          }`}
        >
          {o.rotulo}
        </button>
      ))}
    </div>
  );
}

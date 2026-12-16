// Placa Mercosul: todo veiculo aparece como a sua placa (identidade do artefato).

const TAMANHO = { s: "text-[18px]", m: "text-[26px]", l: "text-[clamp(38px,11vw,54px)]" } as const;

export function Placa({ placa, tamanho = "m", className = "" }: { placa?: string; tamanho?: keyof typeof TAMANHO; className?: string }) {
  return (
    <span
      className={`inline-flex flex-none flex-col overflow-hidden rounded-[.18em] border-[.07em] border-[#1a1a1a] bg-white leading-none text-[#111] shadow-[0_2px_0_rgba(0,0,0,.18)] ${TAMANHO[tamanho]} ${className}`}
    >
      <i className="block bg-bl py-0 pl-[.72em] pr-[.4em] text-center text-[.24em] font-semibold not-italic leading-[1.45] tracking-[.32em] text-white">
        BRASIL
      </i>
      <b className="whitespace-nowrap px-[.28em] pb-[.03em] pt-[.05em] text-center font-cond text-[1em] font-semibold leading-[1.06] tracking-[.07em]">
        {placa || "-------"}
      </b>
    </span>
  );
}

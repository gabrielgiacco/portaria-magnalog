// Marcador das abas que ainda vao ser construidas (some ao fim da Etapa 3).
export function EmBreve({ titulo, etapa }: { titulo: string; etapa: number }) {
  return (
    <div className="miolo">
      <h2 className="mb-3 text-[26px]">{titulo}</h2>
      <div className="rounded-2xl border-[1.5px] border-dashed border-ln px-4 py-7 text-center text-mu">
        Esta aba chega na Etapa {etapa}.
      </div>
    </div>
  );
}

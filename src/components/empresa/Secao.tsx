// Bloco de uma secao da tela Empresa: titulo e conteudo com respiro acima.
export function Secao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-[26px]">{titulo}</h2>
      {children}
    </section>
  );
}

import { exigirPagina } from "@/lib/pagina";
import { Secao } from "@/components/empresa/Secao";
import { QrPortaria } from "@/components/empresa/QrPortaria";
import { LiberacaoSaida } from "@/components/empresa/LiberacaoSaida";
import { Regras } from "@/components/empresa/Regras";
import { Setores } from "@/components/empresa/Setores";
import { RegistrosExemplo } from "@/components/empresa/RegistrosExemplo";

export default async function EmpresaPage() {
  await exigirPagina(["ADMIN", "ESCRITORIO", "PORTARIA"]);
  return (
    <div className="miolo">
      <Secao titulo="QR codes da portaria">
        <QrPortaria />
      </Secao>
      <Secao titulo="Liberação de saída">
        <LiberacaoSaida />
      </Secao>
      <Secao titulo="Regras para o motorista">
        <Regras />
      </Secao>
      <Secao titulo="Setores">
        <Setores />
      </Secao>
      <RegistrosExemplo />
    </div>
  );
}

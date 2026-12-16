// Cria registros de EXEMPLO (marcados exemplo=true) para ver o sistema
// funcionando: 2 aguardando liberacao, 1 liberado, 3 que ja sairam,
// 1 carreta guardada (so o cavalo saiu) e 1 bitrem retirado depois.
// Rodar: npm run db:exemplos   (apaga os exemplos anteriores antes)
// Some tudo pelo botao "Apagar exemplos" da aba Empresa.
import { PrismaClient, type Prisma } from "@prisma/client";

const prisma = new PrismaClient();
const min = (m: number) => new Date(Date.now() - m * 60_000);

// CPFs ficticios com digito verificador valido (nao sao de ninguem)
const BASE = [
  { placa: "RTA4F21", motorista: "José Carlos Andrade", cpf: "52998224725", telefone: "(11) 98877-1020", transportadora: "Expresso Paulista", fornecedor: "Nestlé Brasil", operacao: "DESCARGA", setor: "Recebimento", doca: "3", nf: "184520", lacres: "com", lacresEnt: "ML 004512", carreta: "QWE2B34" },
  { placa: "FGH7J88", motorista: "Marcos Vinícius Lima", cpf: "11144477735", telefone: "(19) 99123-4455", transportadora: "Rodo Sul Cargas", fornecedor: "Ambev", operacao: "COLETA", setor: "Expedição", doca: "7", nf: "77031", lacres: "sem" },
  { placa: "KLM3C45", motorista: "Ana Paula Ribeiro", cpf: "39053344705", transportadora: "Agregado", fornecedor: "Unilever", operacao: "DESCARGA", setor: "Cross-docking", doca: "1", nf: "552190", lacres: "com", lacresEnt: "UL 99821" },
  { placa: "BRA2E19", motorista: "Roberto Ferreira", cpf: "87748248800", transportadora: "TransMinas", fornecedor: "BRF", operacao: "COLETA", setor: "Expedição", doca: "5", nf: "300114", lacres: "sem" },
  { placa: "PQR9D07", motorista: "Luiz Henrique Souza", cpf: "15350946056", transportadora: "Expresso Paulista", fornecedor: "Nestlé Brasil", operacao: "DESCARGA", setor: "Recebimento", doca: "2", nf: "184377", lacres: "com", lacresEnt: "ML 004498" },
  { placa: "STU5A62", motorista: "Carla Mendes", cpf: "05357318093", transportadora: "Rodo Sul Cargas", fornecedor: "Ambev", operacao: "COLETA", setor: "Expedição", doca: "6", nf: "76990", lacres: "sem" },
  // So o cavalo saiu: a carreta segue guardada no patio
  { placa: "GHI6B52", motorista: "Paulo Roberto Dias", cpf: "98765432100", transportadora: "TransMinas", fornecedor: "BRF", operacao: "DESCARGA", setor: "Recebimento", doca: "4", nf: "300290", lacres: "com", lacresEnt: "BR 12077", carreta: "CAR1R01" },
  // Bitrem: so o cavalo saiu, e no dia seguinte outro cavalo buscou a carreta
  { placa: "JKL8C11", motorista: "Sérgio Almeida", cpf: "12345678909", transportadora: "Expresso Paulista", fornecedor: "Unilever", operacao: "DESCARGA", setor: "Cross-docking", doca: "1", nf: "552011", lacres: "sem", carreta: "BIT2A10", bitrem: "BIT2A11" },
] as const;

async function main() {
  const empresa = await prisma.empresa.findUniqueOrThrow({ where: { slug: "magnalog" } });
  const autor = await prisma.usuario.findFirst({ where: { empresaId: empresa.id, funcao: "ADMIN" }, orderBy: { criadoEm: "asc" } });
  if (!autor) throw new Error("Crie o admin antes (npm run db:seed).");

  const apagados = await prisma.registro.deleteMany({ where: { empresaId: empresa.id, exemplo: true } });

  // [entrou ha X min, status, liberado ha Y min, saiu ha Z min, ciencia]
  const linha: [number, "PATIO" | "LIBERADO" | "SAIU" | "CARRETA", number | null, number | null, boolean][] = [
    [95, "PATIO", null, null, true],
    [25, "PATIO", null, null, false],
    [140, "LIBERADO", 12, null, true],
    [300, "SAIU", 215, 200, true],
    [26 * 60, "SAIU", 24 * 60, 23 * 60 + 40, false],
    [3 * 24 * 60, "SAIU", 3 * 24 * 60 - 80, 3 * 24 * 60 - 95, true],
    [8 * 60, "CARRETA", 6 * 60, 6 * 60 - 10, true],
    [2 * 24 * 60, "SAIU", 2 * 24 * 60 - 90, 2 * 24 * 60 - 100, true],
  ];
  // Campos de carreta guardada / retirada por indice
  const extra: Record<number, Partial<Prisma.RegistroUncheckedCreateInput>> = {
    6: { carretaFicou: true },
    7: {
      carretaFicou: true,
      bitremFicou: true,
      libRetPorId: autor.id,
      libRetPor: "Escritório (exemplo)",
      libRetEm: min(26 * 60),
      libRetObs: "Transportadora confirmou a troca de cavalo",
      retiradaEm: min(25 * 60),
      retiradaCavalo: "MNO4D90",
      retiradaMotorista: "Fábio Nogueira",
      retiradaLacres: "EP 55102",
      retiradaPorId: autor.id,
      retiradaPor: "Portaria (exemplo)",
    },
  };

  for (const [i, b] of BASE.entries()) {
    const [ent, status, lib, sai, ciencia] = linha[i];
    const data: Prisma.RegistroUncheckedCreateInput = {
      ...b,
      clientId: `exemplo-${i}-${Date.now()}`,
      empresaId: empresa.id,
      exemplo: true,
      status,
      entrada: min(ent),
      regPorId: autor.id,
      regPor: "Portaria (exemplo)",
      ciencia: ciencia ? min(ent - 5) : null,
      ...(lib !== null && { libPorId: autor.id, libPor: "Escritório (exemplo)", libEm: min(lib), libObs: "Descarga conferida, canhoto assinado" }),
      ...(sai !== null && { saida: min(sai), saidaPorId: autor.id, saidaPor: "Portaria (exemplo)" }),
      ...extra[i],
    };
    await prisma.registro.create({ data });
  }
  console.log(`Exemplos: ${apagados.count} antigos apagados, ${BASE.length} criados.`);
  console.log(`Teste do motorista: CPF 529.982.247-25 e placa RTA4F21 (ou a carreta QWE2B34).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

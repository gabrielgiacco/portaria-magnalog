import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { REGRAS_AGV } from "./regras-agv";

const prisma = new PrismaClient();

async function main() {
  const empresa = await prisma.empresa.upsert({
    where: { slug: "magnalog" },
    update: {},
    create: {
      nome: "Magna Log",
      slug: "magnalog",
      exigeLiberacao: true,
      setores: ["Recebimento", "Expedição", "Cross-docking"],
      regras: REGRAS_AGV,
    },
  });
  console.log(`Empresa: ${empresa.nome} (${empresa.id})`);

  const usuario = (process.env.ADMIN_USUARIO || "").trim().toLowerCase();
  const nome = (process.env.ADMIN_NOME || "").trim();
  const senha = process.env.ADMIN_SENHA || "";
  if (!usuario || !nome || senha.length < 8) {
    console.log("Admin nao criado: defina ADMIN_USUARIO, ADMIN_NOME e ADMIN_SENHA (8+ caracteres) no .env");
    return;
  }
  const existe = await prisma.usuario.findUnique({ where: { usuario } });
  if (existe) {
    console.log(`Admin "${usuario}" ja existe, nada a fazer.`);
    return;
  }
  await prisma.usuario.create({
    data: {
      nome,
      usuario,
      senhaHash: await bcrypt.hash(senha, 12),
      funcao: "ADMIN",
      // O primeiro admin e o dono da plataforma (aprova empresas novas)
      dono: true,
      vinculos: { create: { empresaId: empresa.id, status: "APROVADO", decididoPor: "Instalação", decididoEm: new Date() } },
    },
  });
  console.log(`Admin "${usuario}" criado.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

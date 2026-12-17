"use client";

import type { Funcao } from "@prisma/client";
import { api } from "@/lib/api";
import { DIAS_PARADO, MAX_ADMINS, PRAZO_REMOCAO_DIAS } from "@/lib/acesso";
import { NOME_FUNCAO } from "@/lib/abas";
import { fD } from "@/lib/formato";
import type { MembroEquipe } from "@/lib/usuarios";

type Agir = (fazer: () => Promise<unknown>, msg: string) => Promise<void>;

const patch = (m: MembroEquipe, body: object) => () => api(`/api/usuarios/${m.id}`, { method: "PATCH", body });

/** Uma pessoa da equipe, com as acoes que o admin pode fazer nela. */
export function LinhaMembro({ m, meuId, admins, agir }: { m: MembroEquipe; meuId: string; admins: number; agir: Agir }) {
  const eu = m.id === meuId;

  function trocarSenha() {
    const senha = window.prompt(`Nova senha para ${m.nome} (mínimo 8 caracteres):`);
    if (senha) agir(patch(m, { senha }), `Senha de ${m.nome} trocada. Passe a nova senha para a pessoa.`);
  }

  function pedirRemocao() {
    const ok = window.confirm(
      `Pedir a remoção de ${m.nome}?\n\nEle vê um aviso ao entrar e pode cancelar. Se não cancelar em ${PRAZO_REMOCAO_DIAS} dias, perde o acesso sozinho.`,
    );
    if (ok) agir(() => api("/api/usuarios/remocao", { body: { alvoId: m.id } }), `Remoção de ${m.nome} pedida. Vale em ${PRAZO_REMOCAO_DIAS} dias se ele não cancelar.`);
  }

  function excluir() {
    const ok = window.confirm(
      `Excluir a conta de ${m.nome} (${m.usuario})?\n\nNão dá para desfazer. O nome dele continua nos registros que já fez.`,
    );
    if (ok) agir(() => api(`/api/usuarios/${m.id}`, { method: "DELETE" }), `Conta de ${m.nome} excluída.`);
  }

  const botoes: React.ReactNode[] = [];
  let info: React.ReactNode = null;

  if (m.funcao === "PORTARIA") {
    const dias = m.diasSemRegistro;
    info =
      m.acesso === "SUSPENSO" ? (
        <span className="tag tag-p">Parado há mais de {DIAS_PARADO} dias</span>
      ) : (
        <span className={`text-sm ${dias !== null && dias >= 20 ? "font-semibold text-ort" : "text-mu"}`}>
          {dias === null ? "Ainda não registrou" : dias === 0 ? "Registrou hoje" : `Último registro há ${dias} ${dias === 1 ? "dia" : "dias"}`}
        </span>
      );
    botoes.push(
      m.acesso === "SUSPENSO" ? (
        <button key="v" className="btn btn-k min-h-[44px]" onClick={() => agir(patch(m, { acesso: "aprovar" }), `${m.nome} pode entrar de novo.`)}>
          Devolver acesso
        </button>
      ) : (
        <button
          key="t"
          className="btn btn-r min-h-[44px]"
          onClick={() => window.confirm(`Tirar o acesso de ${m.nome} à sua empresa?`) && agir(patch(m, { acesso: "remover" }), `${m.nome} não vê mais a sua empresa.`)}
        >
          Tirar acesso
        </button>
      ),
    );
  } else if (m.funcao === "ADMIN" && !eu) {
    if (m.remocao) {
      info = (
        <span className="tag tag-p">
          Remoção pedida por {m.remocao.pedidoPor} · vale em {fD(m.remocao.venceEm)}
        </span>
      );
      if (m.remocao.pedidoPorId === meuId) {
        botoes.push(
          <button key="d" className="btn btn-g min-h-[44px]" onClick={() => agir(() => api("/api/usuarios/remocao", { method: "DELETE", body: { id: m.remocao!.id } }), "Pedido de remoção cancelado.")}>
            Desistir da remoção
          </button>,
        );
      }
    } else {
      botoes.push(
        <button key="r" className="btn btn-r min-h-[44px]" onClick={pedirRemocao}>
          Pedir remoção
        </button>,
      );
    }
  } else {
    // Escritorio, ou voce mesmo
    if (eu && m.funcao === "ADMIN") {
      if (admins > 1) {
        botoes.push(
          <button
            key="s"
            className="btn btn-g min-h-[44px]"
            onClick={() => window.confirm("Deixar de ser administrador? Você continua no escritório.") && agir(patch(m, { funcao: "ESCRITORIO" }), "Você agora é do escritório.")}
          >
            Deixar de ser administrador
          </button>,
        );
      }
    } else {
      botoes.push(
        <select
          key="f"
          className="campo w-auto"
          value={m.funcao}
          aria-label={`Função de ${m.nome}`}
          onChange={(e) => {
            const f = e.target.value as Funcao;
            agir(patch(m, { funcao: f }), `${m.nome} agora é ${NOME_FUNCAO[f]}.`);
          }}
        >
          {(Object.keys(NOME_FUNCAO) as Funcao[]).map((f) => (
            <option key={f} value={f} disabled={f === "ADMIN" && admins >= MAX_ADMINS}>
              {NOME_FUNCAO[f]}
              {f === "ADMIN" && admins >= MAX_ADMINS ? " (já tem 2)" : ""}
            </option>
          ))}
        </select>,
      );
    }
    botoes.push(
      <button key="p" className="btn btn-g min-h-[44px]" onClick={trocarSenha}>
        Trocar senha
      </button>,
    );
    if (!eu) {
      botoes.push(
        <button
          key="a"
          className={`btn min-h-[44px] ${m.ativo ? "btn-r" : "btn-g"}`}
          onClick={() => agir(patch(m, { ativo: !m.ativo }), m.ativo ? `${m.nome} não consegue mais entrar.` : `${m.nome} pode entrar de novo.`)}
        >
          {m.ativo ? "Desativar" : "Reativar"}
        </button>,
      );
    }
  }

  // Excluir: qualquer um menos voce e os administradores (o servidor confere o resto)
  if (!eu && m.funcao !== "ADMIN") {
    botoes.push(
      <button key="x" className="btn btn-r min-h-[44px]" onClick={excluir}>
        Excluir
      </button>,
    );
  }

  return (
    <li className="flex flex-wrap items-center gap-3 border-b border-ln py-3">
      <div className="min-w-[160px] flex-1">
        <b className="block font-semibold">
          {m.nome} {eu && <span className="tag">você</span>} {!m.ativo && <span className="tag tag-p">Desativado</span>}
        </b>
        <span className="block text-sm text-mu">{m.usuario}</span>
        {info}
      </div>
      {botoes}
    </li>
  );
}

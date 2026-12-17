# Portaria compartilhada (Golden, Magna, AGV) — desenho

Aprovado pelo Gabriel em 17/12/2026, por partes, na conversa.

## Contexto

Uma única guarita atende as empresas do condomínio (hoje só a Magnalog usa o
sistema; Golden e AGV podem entrar depois). Hoje cada usuário pertence a uma
empresa só, as contas são criadas pelo admin e a portaria usa uma conta
compartilhada — então não dá para saber qual porteiro deixou cada caminhão
entrar.

Regra que não muda: **uma empresa nunca vê dados de outra**. O admin da
Magnalog não vê nada da Golden nem da AGV, e vice-versa.

## 1. Cadastro e aprovação

- O login ganha o link **"Criar conta"** (`/cadastro`, página pública). Campos:
  nome, usuário, senha, e se a pessoa é **Escritório** ou **Portaria**.
  - Escritório escolhe **uma** empresa.
  - Portaria marca **uma ou mais** empresas.
  - "Minha empresa não está na lista": digita o nome da empresa. Vira pedido de
    empresa nova (seção 2) e quem pediu será o admin dela.
- Conta nova não entra até ter ao menos um acesso aprovado. No login aparece
  "Aguardando aprovação".
- O admin de cada empresa vê **Pedidos** na aba Usuários e aprova ou recusa
  quem pediu acesso **à empresa dele**. Porteiro que pediu Golden e Magna
  precisa das duas aprovações; trabalha com a que já foi aprovada.
- O admin pode **tirar o acesso** de um porteiro à empresa dele a qualquer
  momento.
- O porteiro pode pedir uma empresa nova depois, em **Minha conta**. O pedido
  vai para o admin daquela empresa.
- O admin continua podendo criar conta direto, já aprovada, como hoje.
- Limite de tentativas no cadastro por IP (mesmo padrão do login), para evitar
  contas em massa.

## 2. Dono da plataforma

- A conta do Gabriel ganha a marca **dono**. Com ela aparece a tela
  **Plataforma**, que mostra só:
  - empresas pedidas (nome da empresa, nome de quem pediu): aprovar ou recusar.
    Aprovada, a empresa passa a existir e quem pediu vira o admin dela;
  - último recurso de administração (seção 3).
- O dono **não vê** registros, pátio, histórico, agregados nem chat de outras
  empresas. Na Magnalog ele é admin normal.

## 3. Admins de cada empresa

- **No máximo 2 admins** por empresa.
- Um admin transforma em admin alguém do escritório da própria empresa que já
  foi aprovado (enquanto houver vaga).
- A empresa **nunca fica sem admin**: o sistema não deixa desativar, rebaixar ou
  remover o último.
- Um admin pode deixar de ser admin, desde que o outro continue.
- **Remoção do outro admin com prazo de 7 dias:**
  - Um admin pede para remover o outro. O pedido fica pendente por 7 dias.
  - O admin alvo vê um aviso toda vez que entra e pode **cancelar**.
  - Se ninguém cancelar, ao fim do prazo o acesso do alvo àquela empresa é
    removido automaticamente.
- **Último recurso:** se os dois admins saírem e ninguém conseguir entrar, o
  responsável da empresa fala com o dono. O dono escolhe o novo admin entre os
  usuários já aprovados daquela empresa — vê só os nomes, nenhum dado. Se os
  dois que saíram ainda ocupam as vagas, o dono também pode tirar um deles
  (nunca deixando a empresa sem admin).

## 4. Porteiro

- Vê apenas o **Pátio**: veículos e carretas guardadas de todas as empresas que
  atende, com etiqueta da empresa em cada um (e filtro por empresa se atender
  mais de uma). Pode abrir o detalhe de quem está lá dentro.
- **Não vê** Histórico, Empresa, Agregados nem Usuários.
- **Nova entrada:** primeiro campo é a empresa (só aparece se atende mais de
  uma). A busca por placa e nome usa só dados das empresas dele.
- Registra entrada e saída. Liberação continua com o escritório de cada
  empresa.
- **Chat:** uma conversa com cada empresa que atende.
- **Inatividade:** 30 dias sem registrar nenhuma entrada ou saída (somando
  todas as empresas dele) suspendem a conta automaticamente. Para porteiro
  recém-aprovado, conta-se da aprovação. Ao entrar, ele vê "Conta parada há
  mais de 30 dias" e o botão **Pedir liberação de novo**, que gera pedido para
  o admin de cada empresa dele.
- Na aba Usuários, o admin vê de cada porteiro da empresa **há quantos dias foi
  o último registro**, e quem está suspenso por inatividade.

## 5. Escritório e admin

- Continuam vendo só a própria empresa.
- O cartão do pátio mostra **"Entrada por: Fulano"**. Detalhe e Excel já
  mostram quem registrou, liberou e deu saída (`regPor`, `libPor`, `saidaPor`).

## 6. Motorista

- Um QR só, na guarita (o link atual `/motorista` não muda — nada a
  reimprimir).
- O motorista digita CPF e placa; a busca procura em todas as empresas ativas.
- Regras e "li e estou ciente" são os da empresa do registro encontrado.
- "Entradas anteriores" (últimas 10) mostra a empresa de cada uma.

## 7. Dados

- `Empresa.status`: `PENDENTE | ATIVA | RECUSADA` (as existentes ficam `ATIVA`).
- `Usuario`:
  - `dono Boolean @default(false)`;
  - `ultimoRegistroEm DateTime?` (atualizado ao registrar entrada ou saída);
  - `suspensoEm DateTime?` (inatividade);
  - `empresaId` deixa de ser a fonte do acesso: passa a opcional e sem uso, e
    sai numa limpeza posterior (nada é apagado nesta mudança).
- `Vinculo` (novo): `usuarioId`, `empresaId`, `status`
  (`PENDENTE | APROVADO | RECUSADO | REMOVIDO`), `pedidoEm`, `decididoPorId`,
  `decididoPor`, `decididoEm`; único por `(usuarioId, empresaId)`.
- `RemocaoAdmin` (novo): `empresaId`, `alvoId`, `pedidoPorId`, `pedidoPor`,
  `pedidoEm`, `venceEm`, `status` (`PENDENTE | CANCELADA | CONCLUIDA`).
- A migration cria um `Vinculo` `APROVADO` para cada usuário existente, a
  partir do `empresaId` atual, e marca o Gabriel como `dono`.
- Prazos (7 dias da remoção, 30 dias da inatividade) são conferidos na hora em
  que a sessão é lida e quando a aba Usuários é aberta — sem Cron.

## 8. Servidor e segurança

- `exigirSessao` passa a devolver as empresas aprovadas do usuário, relidas do
  banco a cada requisição (como já acontece com `ativo`).
- Escritório e admin: a empresa é a única aprovada dele.
- Porteiro: rotas que recebem empresa conferem que ela está entre as aprovadas
  dele; listagens filtram por `empresaId in (aprovadas)`.
- Nada depende do que o navegador envia.

## 9. O que já existe

- Contas atuais continuam funcionando, aprovadas na Magnalog. Nenhum registro
  apagado.
- Recomendação: cada porteiro cria a própria conta e depois a conta de
  portaria compartilhada é desativada.

## 10. Testes

`npm test` cobre as regras puras: limite de 2 admins e último admin, prazo da
remoção, inatividade de 30 dias, quem pode ver o quê por função e empresa,
busca do motorista entre empresas. Roteiro manual no localhost com três
contas (admin Magna, admin Golden de teste, porteiro das duas) antes do push.

## Fora deste trabalho

- Vídeo de apresentação para as outras empresas: depois que isto estiver no
  ar, gravado com as telas reais.

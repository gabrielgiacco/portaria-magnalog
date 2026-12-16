/**
 * Identificador aleatorio gerado no aparelho (clientId de registro e foto).
 * crypto.randomUUID so existe em HTTPS/localhost; no celular acessando o
 * computador pela rede (http://192.168...) ele nao existe, mas
 * getRandomValues existe e basta.
 */
export function novoId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
}

// fetch para as rotas da propria API: JSON na ida e na volta, e o texto de
// erro do servidor ({ erro }) vira a mensagem da excecao.
export async function api<T = unknown>(url: string, init?: { method?: string; body?: unknown }): Promise<T> {
  const r = await fetch(url, {
    method: init?.method ?? (init?.body !== undefined ? "POST" : "GET"),
    headers: init?.body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j?.erro || "Não foi possível concluir agora. Tente de novo.");
  return j as T;
}

export const EVENTO_SESSAO_INVALIDA = "musik:sessao-invalida";

export async function fetchAutenticado(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const resposta = await fetch(input, init);
  if (resposta.status === 401 && typeof window !== "undefined") {
    window.dispatchEvent(new Event(EVENTO_SESSAO_INVALIDA));
  }
  return resposta;
}

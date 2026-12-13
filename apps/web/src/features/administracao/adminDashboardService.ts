import { fetchAutenticado } from "../../shared/authenticatedFetch";

type RespostaTotalUsuarios = { totalUsuarios: number };
type RespostaErro = { message?: string | string[] };

export async function obterTotalUsuarios(token: string): Promise<number> {
  const resposta = await fetchAutenticado("/api/usuarios/admin/total", {
    headers: { Authorization: `Bearer ${token}` }
  });
  const retorno = await resposta.json() as RespostaTotalUsuarios | RespostaErro;
  if (!resposta.ok || !("totalUsuarios" in retorno) || typeof retorno.totalUsuarios !== "number") {
    const mensagem = "message" in retorno ? retorno.message : undefined;
    throw new Error(Array.isArray(mensagem) ? mensagem[0] : mensagem ?? "Não foi possível consultar o total de usuários.");
  }
  return retorno.totalUsuarios;
}

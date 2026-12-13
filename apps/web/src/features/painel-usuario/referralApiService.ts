import { fetchAutenticado } from "../../shared/authenticatedFetch";

export type ResumoIndicacoesUsuario = {
  codigoIndicacao: string;
  totalIndicados: number;
  clavesRecebidas: string;
  indicacoes: {
    id: string;
    nome: string;
    nomeUsuario: string;
    criadoEm: string;
    status: "PENDENTE" | "VALIDADA" | "INVALIDADA";
    clavesGeradas: string;
  }[];
};

type RespostaErro = { message?: string | string[] };

async function obterJson<T>(resposta: Response, mensagemPadrao: string): Promise<T> {
  if (!resposta.ok) {
    const erro = await resposta.json().catch(() => ({})) as RespostaErro;
    const mensagem = erro.message;
    throw new Error(Array.isArray(mensagem) ? mensagem[0] ?? mensagemPadrao : mensagem ?? mensagemPadrao);
  }
  return resposta.json() as Promise<T>;
}

export async function obterSaldoClaves(token: string, signal?: AbortSignal): Promise<string> {
  const resposta = await fetchAutenticado("/api/claves/carteira", {
    headers: { Authorization: "Bearer " + token },
    signal
  });
  const carteira = await obterJson<{ saldoAtual: string }>(resposta, "Não foi possível carregar seu saldo de Claves.");
  return carteira.saldoAtual;
}

export async function obterMinhasIndicacoes(token: string, signal?: AbortSignal): Promise<ResumoIndicacoesUsuario> {
  const resposta = await fetchAutenticado("/api/indicacoes/minhas", {
    headers: { Authorization: "Bearer " + token },
    signal
  });
  return obterJson<ResumoIndicacoesUsuario>(resposta, "Não foi possível carregar suas indicações.");
}

export function formatarClaves(valor: string | number): string {
  const numero = Number(valor);
  return Number.isFinite(numero)
    ? new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 }).format(numero)
    : "—";
}
export type EstadoDisponivel = { siglaUf: string; nomeUf: string };
export type CidadeDisponivel = { codigoIbge: string; nomeCidade: string };
export type DadosCadastroUsuario = {
  nomeCompleto: string;
  nomeUsuario: string;
  email: string;
  telefone: string;
  senha: string;
  confirmarSenha: string;
  siglaUf: string;
  codigoIbgeCidade: string;
  codigoAvatar: string;
  codigoConvite?: string;
};
type RespostaErro = { message?: string | string[] };
type RespostaCadastro = { mensagem?: string };

async function obterMensagemErro(resposta: Response, mensagemPadrao: string): Promise<string> {
  const retorno = await resposta.json().catch(() => ({})) as RespostaErro;
  const mensagem = retorno.message;
  return Array.isArray(mensagem) ? mensagem[0] ?? mensagemPadrao : mensagem ?? mensagemPadrao;
}

async function obterJson<T>(resposta: Response, mensagemPadrao: string): Promise<T> {
  if (!resposta.ok) throw new Error(await obterMensagemErro(resposta, mensagemPadrao));
  return resposta.json() as Promise<T>;
}

export async function listarEstadosDisponiveis(): Promise<EstadoDisponivel[]> {
  return obterJson(await fetch("/api/cadastro/ufs"), "Não foi possível carregar os estados.");
}

export async function listarCidadesCadastradas(siglaUf: string, signal: AbortSignal): Promise<CidadeDisponivel[]> {
  const resposta = await fetch("/api/cadastro/ufs/" + encodeURIComponent(siglaUf) + "/cidades", { signal });
  return obterJson(resposta, "Não foi possível carregar as cidades cadastradas.");
}

export async function listarCidadesDoIbge(siglaUf: string, signal: AbortSignal): Promise<CidadeDisponivel[]> {
  const resposta = await fetch("/api/cadastro/ufs/" + encodeURIComponent(siglaUf) + "/cidades/ibge", { signal });
  return obterJson(resposta, "Não foi possível buscar cidades no IBGE.");
}

export async function cadastrarUsuario(dados: DadosCadastroUsuario): Promise<RespostaCadastro> {
  const resposta = await fetch("/api/cadastro/usuarios", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados)
  });
  return obterJson(resposta, "Não foi possível criar a conta.");
}
import { fetchAutenticado } from "../../shared/authenticatedFetch";

export type EstadoPerfil = { siglaUf: string; nomeUf: string };
export type CidadePerfil = { codigoIbge: string; nomeCidade: string };
export type ResultadoValidacaoCidadePerfil = CidadePerfil & { jaExistia: boolean };
export type DadosPerfilUsuario = {
  idUsuario: string;
  nomeCompleto: string;
  nomeUsuario: string;
  email: string;
  telefone: string | null;
  siglaUf: string;
  codigoIbgeCidade: string;
  nomeCidade: string;
  codigoAvatar: string;
  apresentacaoPublica: string;
  estilosMusicais: string[];
};
export type DadosSalvarPerfil = Omit<DadosPerfilUsuario, "idUsuario" | "nomeUsuario" | "nomeCidade"> & {
  senhaAtual?: string;
  novaSenha?: string;
  confirmarSenha?: string;
};
type RespostaErro = { message?: string | string[] };

async function mensagemErro(resposta: Response): Promise<string> {
  const retorno = await resposta.json().catch(() => ({})) as RespostaErro;
  const mensagem = retorno.message;
  return Array.isArray(mensagem) ? mensagem[0] ?? "Não foi possível concluir a operação." : mensagem ?? "Não foi possível concluir a operação.";
}

export async function obterPerfilUsuario(idUsuario: string, token: string): Promise<DadosPerfilUsuario> {
  const resposta = await fetchAutenticado(`/api/usuarios/${idUsuario}/perfil`, { headers: { Authorization: `Bearer ${token}` } });
  if (!resposta.ok) throw new Error(await mensagemErro(resposta));
  return resposta.json() as Promise<DadosPerfilUsuario>;
}

export async function salvarPerfilUsuario(idUsuario: string, token: string, dados: DadosSalvarPerfil): Promise<DadosPerfilUsuario> {
  const resposta = await fetchAutenticado(`/api/usuarios/${idUsuario}/perfil`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(dados)
  });
  const retorno = await resposta.json().catch(() => ({})) as { perfil?: DadosPerfilUsuario; message?: string | string[] };
  if (!resposta.ok) {
    const mensagem = retorno.message;
    throw new Error(Array.isArray(mensagem) ? mensagem[0] ?? "Não foi possível salvar o perfil." : mensagem ?? "Não foi possível salvar o perfil.");
  }
  if (!retorno.perfil) throw new Error("A API não retornou os dados atualizados do perfil.");
  return retorno.perfil;
}

export async function validarCidadePerfil(idUsuario: string, token: string, siglaUf: string, nomeCidade: string): Promise<ResultadoValidacaoCidadePerfil> {
  const resposta = await fetchAutenticado(`/api/usuarios/${idUsuario}/perfil/cidades/validar`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ siglaUf, nomeCidade })
  });
  if (!resposta.ok) throw new Error(await mensagemErro(resposta));
  return resposta.json() as Promise<ResultadoValidacaoCidadePerfil>;
}

export async function desativarContaUsuario(idUsuario: string, token: string): Promise<void> {
  const resposta = await fetchAutenticado(`/api/usuarios/${idUsuario}/perfil/desativar`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!resposta.ok) throw new Error(await mensagemErro(resposta));
}

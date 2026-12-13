import { fetchAutenticado } from "../../shared/authenticatedFetch";

export type StatusAnuncio = "RASCUNHO" | "ATIVO" | "ENCERRADO" | "CANCELADO";
export type TipoAnuncioApi = "service" | "sale" | "community";
export type AbrangenciaAnuncio = "Brasil" | "Cidade";

export type DadosAnuncioApi = {
  tipoAnuncio: TipoAnuncioApi;
  abrangencia: AbrangenciaAnuncio;
  categoria: string;
  titulo: string;
  descricao: string;
  precoModo?: "PRECO" | "A_COMBINAR";
  preco?: string;
  siglaUf?: string;
  codigoIbgeCidade?: string;
  aceiteResponsabilidadeContato: boolean;
  aceiteCondicoesVenda?: boolean;
  detalhes?: Record<string, unknown>;
  redesSociais?: { plataforma: string; endereco: string }[];
  imagemDataUrl?: string | null;
};

export type AnuncioApi = {
  id: string;
  tipoAnuncio: TipoAnuncioApi;
  abrangencia: AbrangenciaAnuncio;
  idCidade: string | null;
  codigoIbgeCidade: string | null;
  siglaUf: string | null;
  cidade: string | null;
  categoria: string;
  titulo: string;
  descricao: string;
  precoModo: "PRECO" | "A_COMBINAR" | null;
  preco: string | null;
  imagemUrl: string | null;
  imagemDataUrl?: string | null;
  status: StatusAnuncio;
  aceiteResponsabilidadeContato: boolean;
  aceiteCondicoesVenda: boolean;
  criadoEm: string;
  atualizadoEm: string;
  publicadoEm: string | null;
  expiraEm: string | null;
  prazoVigenciaDias: number | null;
  renovadoParaId: string | null;
  detalhes?: Record<string, unknown>;
  redesSociais?: { plataforma: string; endereco: string }[];
};

type RespostaErro = { message?: string | string[] };

async function obterJson<T>(resposta: Response, mensagemPadrao: string): Promise<T> {
  const conteudo = await resposta.json().catch(() => ({})) as T & RespostaErro;
  if (!resposta.ok) {
    const mensagem = conteudo.message;
    throw new Error(Array.isArray(mensagem) ? mensagem[0] ?? mensagemPadrao : mensagem ?? mensagemPadrao);
  }
  return conteudo;
}

async function enviar<T>(token: string, rota: string, metodo: string, mensagem: string, dados?: unknown): Promise<T> {
  const resposta = await fetchAutenticado(rota, {
    method: metodo,
    headers: { Authorization: "Bearer " + token, ...(dados ? { "Content-Type": "application/json" } : {}) },
    body: dados ? JSON.stringify(dados) : undefined
  });
  return obterJson<T>(resposta, mensagem);
}

export function criarRascunhoAnuncio(token: string, dados: DadosAnuncioApi): Promise<AnuncioApi> {
  return enviar(token, "/api/anuncios/rascunhos", "POST", "Não foi possível salvar o rascunho.", dados);
}

export function listarMeusAnuncios(token: string, signal?: AbortSignal): Promise<{ anuncios: AnuncioApi[]; total: number; pagina: number; limite: number }> {
  return fetchAutenticado("/api/anuncios/minhas", { headers: { Authorization: "Bearer " + token }, signal })
    .then((resposta) => obterJson(resposta, "Não foi possível carregar seus anúncios."));
}

export function contarMeusAnunciosAtivos(token: string, signal?: AbortSignal): Promise<number> {
  return fetchAutenticado("/api/anuncios/minhas/quantidade-ativos", { headers: { Authorization: "Bearer " + token }, signal })
    .then((resposta) => obterJson<{ anunciosAtivos: number }>(resposta, "Não foi possível carregar a quantidade de anúncios ativos."))
    .then((resumo) => resumo.anunciosAtivos);
}

export function obterMeuAnuncio(token: string, id: string, signal?: AbortSignal): Promise<AnuncioApi> {
  return fetchAutenticado("/api/anuncios/" + encodeURIComponent(id), { headers: { Authorization: "Bearer " + token }, signal })
    .then((resposta) => obterJson(resposta, "Não foi possível carregar este anúncio."));
}

export function atualizarMeuAnuncio(token: string, id: string, dados: DadosAnuncioApi): Promise<AnuncioApi> {
  return enviar(token, "/api/anuncios/" + encodeURIComponent(id), "PUT", "Não foi possível atualizar o anúncio.", dados);
}

export function publicarMeuAnuncio(token: string, id: string): Promise<AnuncioApi> {
  return enviar(token, "/api/anuncios/" + encodeURIComponent(id) + "/publicar", "POST", "Não foi possível publicar o anúncio.");
}

export function encerrarMeuAnuncio(token: string, id: string): Promise<AnuncioApi> {
  return enviar(token, "/api/anuncios/" + encodeURIComponent(id) + "/encerrar", "POST", "Não foi possível encerrar o anúncio.");
}

export function renovarMeuAnuncio(token: string, id: string): Promise<AnuncioApi> {
  return enviar(token, "/api/anuncios/" + encodeURIComponent(id) + "/renovar", "POST", "Não foi possível renovar o anúncio.");
}
import { useLayoutEffect, useState, type ReactNode, type SyntheticEvent } from "react";
import { Link } from "react-router";
import { Botao, CabecalhoMusik, PopupNotificacao } from "../../shared/design-system";
import { IconeRede } from "./socialIcon";
import { idCategoriasNacionais } from "./homepageCategories";
import type { AnuncioCategoriaNacional, DadosCategoriaNacional, FiltroCategoriaNacional } from "./categoriasNacionais";
import "./categoriaNacional.css";

const estados = { PR: "Paraná", SP: "São Paulo", SC: "Santa Catarina", RS: "Rio Grande do Sul" };
const voltarParaCategorias = `/#${idCategoriasNacionais}`;
const redesDestaque = [["instagram", "Instagram"], ["facebook", "Facebook"], ["youtube", "YouTube"], ["whatsapp", "WhatsApp"]] as const;
const rotulosFiltros = {
  condicao: { titulo: "Condição", todos: "Novos e usados" },
  estilo: { titulo: "Estilo musical", todos: "Todos os estilos" },
  tipo: { titulo: "Tipo", todos: "Todos os tipos" },
};

type ContextoCidade = {
  cidade: string;
  uf: string;
  destaque: string;
  anuncioEmDestaque?: AnuncioCategoriaNacional;
  caminhoEscolha: string;
  categorias: ReactNode;
};

function fotoAnuncio(foto: string, largura: number) {
  return `https://images.unsplash.com/photo-${foto}?auto=format&fit=crop&w=${largura}&q=85`;
}

function usarFotoReserva(evento: SyntheticEvent<HTMLImageElement>) {
  const imagem = evento.currentTarget;
  const reserva = "/imagens/avatares/onda-sonora.webp";
  if (imagem.getAttribute("src") !== reserva) imagem.src = reserva;
}

function prepararBusca(texto: string) {
  return texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

function alternarMarcacao(atuais: readonly string[], id: string) {
  return atuais.includes(id) ? atuais.filter((item) => item !== id) : [...atuais, id];
}

export function CategoriaNacional({
  titulo, descricao, buscaPlaceholder, vazio, anuncios, destaque: dadosDestaque,
  filtrarLocalizacao = true, filtrosExtras = [], rotuloValor = "Valor", avisoNegociacao, contextoCidade,
}: DadosCategoriaNacional & { contextoCidade?: ContextoCidade }) {
  const destaque = anuncios.find(({ id }) => id === dadosDestaque.id) ?? anuncios[0];
  const [estado, definirEstado] = useState("");
  const [cidade, definirCidade] = useState("");
  const [busca, definirBusca] = useState("");
  const [filtros, definirFiltros] = useState<Partial<Record<FiltroCategoriaNacional, string>>>({});
  const [aplausos, definirAplausos] = useState<string[]>([]);
  const [favoritos, definirFavoritos] = useState<string[]>([]);
  const [aviso, definirAviso] = useState("");

  useLayoutEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, []);

  const termo = prepararBusca(busca);
  const cidades = [...new Set(anuncios.filter((anuncio) => !estado || anuncio.uf === estado).flatMap((anuncio) => anuncio.cidade ? [anuncio.cidade] : []))];
  const resultados = anuncios.filter((curso) => (
    (!contextoCidade || (curso.uf === contextoCidade.uf && prepararBusca(curso.cidade ?? "") === prepararBusca(contextoCidade.cidade))) &&
    (!estado || curso.uf === estado) && (!cidade || curso.cidade === cidade) &&
    filtrosExtras.every((campo) => !filtros[campo] || curso[campo] === filtros[campo]) &&
    prepararBusca([curso.titulo, curso.anunciante, curso.descricao, curso.tema, curso.formato, curso.cidade, curso.uf, curso.localizacao, curso.condicao, curso.estilo, curso.tipo].join(" ")).includes(termo)
  ));
  const contagem = <span className="categoria-nacional-contagem" role="status">{resultados.length} {resultados.length === 1 ? "anúncio demonstrativo" : "anúncios demonstrativos"}</span>;
  const anuncioEmDestaque = contextoCidade?.anuncioEmDestaque;
  const tituloDestaque = anuncioEmDestaque?.titulo ?? contextoCidade?.destaque ?? destaque.titulo;
  const descricaoDestaque = contextoCidade
    ? anuncioEmDestaque?.descricao ?? `Descubra artistas e projetos de ${contextoCidade.cidade}, conheça seu som e acompanhe as novidades da cena musical local.`
    : dadosDestaque.descricao ?? destaque.descricao;
  const fotoDestaque = contextoCidade ? anuncioEmDestaque?.foto ?? "1506157786151-b8491531f063" : destaque.foto;
  const altDestaque = contextoCidade ? anuncioEmDestaque?.titulo ?? "Público em uma apresentação musical" : dadosDestaque.alt;

  return <div className="categoria-nacional-pagina">
    <CabecalhoMusik><Link className="ui-botao ui-botao--contorno" to={contextoCidade?.caminhoEscolha ?? "/"} state={contextoCidade ? { cidade: contextoCidade.cidade, uf: contextoCidade.uf } : { voltarAoTopo: true }}>Voltar</Link></CabecalhoMusik>
    <main className="categoria-nacional-conteudo" aria-labelledby="categoria-nacional-titulo">
      <Link className="categoria-nacional-voltar" to={contextoCidade?.caminhoEscolha ?? voltarParaCategorias} state={contextoCidade && { cidade: contextoCidade.cidade, uf: contextoCidade.uf }}>
        {contextoCidade ? "← Voltar à escolha de cidade" : "← Voltar à página inicial"}
      </Link>
      <header className="categoria-nacional-cabecalho">
        <div><h1 id="categoria-nacional-titulo">{contextoCidade ? <>Encontre na <span className="cidade-titulo-destaque">sua cidade</span></> : titulo}</h1><p>{contextoCidade ? `Explore músicos, espaços e serviços presenciais em ${contextoCidade.cidade}.` : descricao}</p>
          {avisoNegociacao && <details className="categoria-nacional-aviso"><summary>Saiba mais sobre os anúncios e as negociações</summary><p>{avisoNegociacao}</p></details>}
        </div>
        {contextoCidade ? <span className="categoria-nacional-contagem">⌖ {contextoCidade.cidade} · {contextoCidade.uf}</span> : contagem}
      </header>

      <section className="categoria-nacional-destaque" aria-label={contextoCidade ? `Destaque de ${contextoCidade.cidade}` : `Destaque nacional em ${titulo}`}>
        <img key={fotoDestaque} src={fotoAnuncio(fotoDestaque, 1000)} alt={altDestaque} onError={usarFotoReserva} />
        <div className="categoria-nacional-destaque-texto">
          {contextoCidade && <span className="cidade-destaque-rotulo">Destaque de {contextoCidade.cidade}</span>}
          <h2>{tituloDestaque}</h2>
          <p>{descricaoDestaque}</p>
          <div className="categoria-nacional-destaque-acoes">
            <div className="home-redes" aria-label="Redes sociais do destaque">
              {redesDestaque.map(([tipo, nome]) => <button key={tipo} type="button" aria-label={nome} onClick={() => definirAviso(`O perfil de ${nome} deste anúncio de exemplo ainda não está disponível.`)}><IconeRede tipo={tipo} /></button>)}
            </div>
            <Botao variante="contorno" onClick={() => definirAviso(!contextoCidade && destaque.valor ? `${destaque.descricao} ${rotuloValor}: ${destaque.valor}.` : descricaoDestaque)}>Saiba mais</Botao>
          </div>
        </div>
      </section>

      {contextoCidade && <>
        {contextoCidade.categorias}
        <header className="categoria-nacional-cabecalho cidade-resultados-cabecalho"><div><h2>{titulo}</h2><p>{descricao}</p></div>{contagem}</header>
      </>}

      <form className={`categoria-nacional-filtros${filtrosExtras.length || !filtrarLocalizacao ? " categoria-nacional-filtros-flexiveis" : ""}`} aria-label={`Filtrar ${titulo}`} onSubmit={(evento) => evento.preventDefault()}>
        {filtrarLocalizacao && <><label>Estado<select className="ui-controle ui-seletor" value={estado} onChange={(evento) => { definirEstado(evento.target.value); definirCidade(""); }}>
          <option value="">Todos os estados</option>{Object.entries(estados).map(([uf, nome]) => <option key={uf} value={uf}>{nome}</option>)}
        </select></label>
        <label>Cidade<select className="ui-controle ui-seletor" value={cidade} onChange={(evento) => definirCidade(evento.target.value)}>
          <option value="">Todas as cidades</option>{cidades.map((nome) => <option key={nome}>{nome}</option>)}
        </select></label></>}
        {filtrosExtras.map((campo) => {
          const { titulo: rotulo, todos } = rotulosFiltros[campo];
          const valores = [...new Set(anuncios.flatMap((anuncio) => anuncio[campo] ? [anuncio[campo]] : []))].sort((a, b) => a.localeCompare(b, "pt-BR"));
          return <label key={campo}>{rotulo}<select className="ui-controle ui-seletor" value={filtros[campo] ?? ""} onChange={(evento) => definirFiltros({ ...filtros, [campo]: evento.target.value })}>
            <option value="">{todos}</option>{valores.map((valor) => <option key={valor}>{valor}</option>)}
          </select></label>;
        })}
        <label>Buscar nesta categoria<input className="ui-controle" type="search" placeholder={buscaPlaceholder} value={busca} onChange={(evento) => definirBusca(evento.target.value)} /></label>
        <Botao variante="contorno" type="button" onClick={() => { definirEstado(""); definirCidade(""); definirBusca(""); definirFiltros({}); }}>{!filtrarLocalizacao && !filtrosExtras.length ? "Limpar busca" : "Limpar filtros"}</Botao>
      </form>

      <section aria-label={`Anúncios de ${titulo}`} className="categoria-nacional-resultados">
        {resultados.length ? resultados.map((curso) => {
          const aplaudido = aplausos.includes(curso.id);
          const favorito = favoritos.includes(curso.id);
          return <article key={curso.id} className="categoria-nacional-item">
            <img src={fotoAnuncio(curso.foto, 700)} alt={curso.titulo} loading="lazy" onError={usarFotoReserva} />
            <div className="categoria-nacional-item-conteudo">
              <h2>{curso.titulo}</h2>
              <div className="categoria-nacional-metadados"><span>Usuário: <strong>{curso.anunciante}</strong></span>{(curso.localizacao || curso.cidade) && <span>{curso.localizacao ?? `⌖ ${curso.cidade} · ${curso.uf}`}</span>}{curso.formato && <span>{curso.formato}</span>}</div>
              <p>{curso.descricao}</p>
              {curso.valor && <p><strong>{rotuloValor}:</strong> {curso.valor}</p>}
              {curso.detalhes?.map((detalhe) => <p key={detalhe}>{detalhe}</p>)}
              <div className="categoria-nacional-item-rodape">
                <div className="categoria-nacional-tags">
                  {curso.canais.map((canal) => <Botao key={canal} variante="texto" onClick={() => definirAviso(`O canal ${canal} deste anúncio de exemplo ainda não está disponível.`)}>{canal}</Botao>)}
                  {curso.tema && <span>{curso.tema}</span>}
                </div>
                <div className="categoria-nacional-item-acoes">
                  <button type="button" onClick={() => definirAviso("O contato com anunciantes ainda não está disponível nesta categoria.")}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 8 8 6 8-6" /></svg> Mensagem
                  </button>
                  <button type="button" aria-pressed={aplaudido} onClick={() => definirAplausos((atuais) => alternarMarcacao(atuais, curso.id))}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 13V8a1.25 1.25 0 0 1 2.5 0v3-5a1.25 1.25 0 0 1 2.5 0v5-6a1.25 1.25 0 0 1 2.5 0v6-4a1.25 1.25 0 0 1 2.5 0v6a6 6 0 0 1-11 3l-2-2a1.4 1.4 0 0 1 2-2l1 1Z" /><path d="m18 4 2-2m0 6h2" /></svg>{aplaudido ? "1 aplauso" : "0 aplausos"}
                  </button>
                  <button type="button" aria-label={`Favoritar ${curso.titulo}`} aria-pressed={favorito} onClick={() => definirFavoritos((atuais) => alternarMarcacao(atuais, curso.id))}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20C6 16 3 13 3 8.5a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1C21 13 18 16 12 20Z" /></svg>
                  </button>
                  <details className="categoria-nacional-menu">
                    <summary aria-label={`Mais opções para ${curso.titulo}`}>•••</summary>
                    <button type="button" onClick={() => definirAviso("Este é um anúncio de exemplo. A opção de denúncia será usada nos anúncios publicados.")}>Denunciar</button>
                  </details>
                </div>
              </div>
            </div>
          </article>;
        }) : <p className="categoria-nacional-vazio">{vazio}</p>}
      </section>
    </main>
    {aviso && <PopupNotificacao variante="informacao" titulo={titulo} mensagem={aviso} textoBotao="OK" aoFechar={() => definirAviso("")} />}
  </div>;
}

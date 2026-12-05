import { useState } from "react";
import { Botao } from "../../shared/design-system";
import "./userAds.css";

type EstadoAnuncio = "Ativos" | "Encerrados" | "Rascunhos";
type AnuncioDemonstrativo = { id: number; titulo: string; estado: EstadoAnuncio; diasRestantes?: number };

const anunciosIniciais: AnuncioDemonstrativo[] = [
  { id: 1, titulo: "Guitarra elétrica usada", estado: "Ativos", diasRestantes: 42 },
  { id: 2, titulo: "Show da Banda Horizonte", estado: "Ativos", diasRestantes: 18 },
  { id: 3, titulo: "Aulas de guitarra", estado: "Ativos", diasRestantes: 30 },
  { id: 4, titulo: "Pedal de guitarra usado", estado: "Encerrados" },
  { id: 5, titulo: "Projeto acústico autoral", estado: "Rascunhos" }
];

const abasAnuncios: EstadoAnuncio[] = ["Ativos", "Encerrados", "Rascunhos"];

export function AnunciosUsuario() {
  const [anuncios, definirAnuncios] = useState(anunciosIniciais);
  const [abaAtual, definirAbaAtual] = useState<EstadoAnuncio>("Ativos");
  const [menuAberto, definirMenuAberto] = useState<number | null>(null);
  const [aviso, definirAviso] = useState("");
  const quantidade = (estado: EstadoAnuncio) => anuncios.filter((anuncio) => anuncio.estado === estado).length;

  function alterarEstado(anuncio: AnuncioDemonstrativo, estado: EstadoAnuncio) {
    definirAnuncios((atuais) => atuais.map((item) => item.id === anuncio.id
      ? { ...item, estado, diasRestantes: estado === "Ativos" ? 180 : undefined }
      : item));
    definirMenuAberto(null);
    definirAbaAtual(estado);
    definirAviso(estado === "Ativos" ? "Anúncio renovado nesta demonstração." : "Anúncio movido para Encerrados nesta demonstração.");
  }

  const anunciosVisiveis = anuncios.filter((anuncio) => anuncio.estado === abaAtual);

  return <section className="painel-pagina anuncios-pagina" aria-labelledby="anuncios-titulo">
    <header className="anuncios-cabecalho">
      <div><h1 id="anuncios-titulo">Anúncios</h1><p>Gerencie, edite e acompanhe seus anúncios no Musik.</p></div>
      <Botao variante="primario" className="anuncios-criar" onClick={() => definirAviso("O formulário de criação de anúncios será conectado na próxima etapa.")}><span aria-hidden="true">＋</span> Criar novo anúncio</Botao>
    </header>

    <section className="anuncios-lista" aria-labelledby="anuncios-lista-titulo">
      <div className="anuncios-lista-cabecalho">
        <h2 id="anuncios-lista-titulo">Todos os anúncios</h2>
        <div className="anuncios-abas" role="tablist" aria-label="Situação dos anúncios">
          {abasAnuncios.map((aba) => <button key={aba} type="button" role="tab" aria-selected={abaAtual === aba} className={abaAtual === aba ? "ativa" : ""} onClick={() => { definirAbaAtual(aba); definirMenuAberto(null); definirAviso(""); }}>
            {aba} ({quantidade(aba)})
          </button>)}
        </div>
      </div>

      <div className="anuncios-itens" role="tabpanel" aria-label={abaAtual}>
        {anunciosVisiveis.length ? anunciosVisiveis.map((anuncio) => <article className="anuncios-item" key={anuncio.id}>
          <strong className="anuncios-item-titulo">{anuncio.titulo}</strong>
          <div className="anuncios-item-situacao">{abaAtual === "Ativos" ? <>Vence em:<strong>{anuncio.diasRestantes} dias</strong></> : abaAtual === "Encerrados" ? <>Situação:<strong className="encerrado">Encerrado</strong></> : <>Situação:<strong>Rascunho</strong></>}</div>
          <div className="anuncios-item-acoes">
            <button type="button" className="anuncios-editar" onClick={() => definirAviso("A edição do anúncio será conectada na próxima etapa.")}>Editar</button>
            {abaAtual === "Rascunhos" && <button type="button" className="anuncios-publicar" onClick={() => alterarEstado(anuncio, "Ativos")}>Publicar</button>}
            {abaAtual !== "Rascunhos" && <div className="anuncios-mais-wrap">
              <button type="button" className="anuncios-mais" aria-label={`Mais opções para ${anuncio.titulo}`} aria-haspopup="menu" aria-expanded={menuAberto === anuncio.id} onClick={() => definirMenuAberto(menuAberto === anuncio.id ? null : anuncio.id)}>•••</button>
              {menuAberto === anuncio.id && <div className="anuncios-menu" role="menu">
                <button type="button" role="menuitem" onClick={() => alterarEstado(anuncio, abaAtual === "Ativos" ? "Encerrados" : "Ativos")}>{abaAtual === "Ativos" ? "Encerrar anúncio" : "Renovar anúncio"}</button>
              </div>}
            </div>}
          </div>
        </article>) : <p className="anuncios-vazio">Você ainda não tem anúncios {abaAtual.toLocaleLowerCase("pt-BR")}.</p>}
      </div>
    </section>
    <p className="anuncios-feedback" role="status" aria-live="polite">{aviso}</p>
  </section>;
}

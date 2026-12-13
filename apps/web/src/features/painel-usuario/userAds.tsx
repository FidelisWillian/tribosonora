import { useEffect, useState } from "react";
import { Botao, PopupNotificacao, type VariantePopupNotificacao } from "../../shared/design-system";
import { encerrarMeuAnuncio, listarMeusAnuncios, publicarMeuAnuncio, renovarMeuAnuncio, type AnuncioApi, type StatusAnuncio } from "./advertisementApiService";
import "./userAds.css";

type AbaAnuncio = Exclude<StatusAnuncio, "CANCELADO">;
type NotificacaoAnuncio = { variante: VariantePopupNotificacao; titulo: string; mensagem: string };
type Propriedades = { token: string; abaInicial?: AbaAnuncio; aoCriarAnuncio: () => void; aoEditarAnuncio: (id: string, aba: AbaAnuncio) => void };
const abasAnuncios: { status: AbaAnuncio; rotulo: string }[] = [
  { status: "ATIVO", rotulo: "Ativos" },
  { status: "ENCERRADO", rotulo: "Encerrados" },
  { status: "RASCUNHO", rotulo: "Rascunhos" }
];
const mensagensSemAnuncios: Record<AbaAnuncio, string> = {
  ATIVO: "Você ainda não tem anúncios ativos.",
  ENCERRADO: "Você não tem anúncios encerrados.",
  RASCUNHO: "Você ainda não tem anúncios em rascunho.",
};

function rotuloStatus(status: StatusAnuncio): string {
  return abasAnuncios.find((aba) => aba.status === status)?.rotulo ?? "Cancelados";
}

export function AnunciosUsuario({ token, abaInicial, aoCriarAnuncio, aoEditarAnuncio }: Propriedades) {
  const [anuncios, definirAnuncios] = useState<AnuncioApi[]>([]);
  const [abaAtual, definirAbaAtual] = useState<AbaAnuncio>(abaInicial ?? "ATIVO");
  const [menuAberto, definirMenuAberto] = useState<string | null>(null);
  const [aviso, definirAviso] = useState("");
  const [notificacao, definirNotificacao] = useState<NotificacaoAnuncio | null>(null);
  const [carregando, definirCarregando] = useState(true);
  const [acaoEmCurso, definirAcaoEmCurso] = useState<string | null>(null);

  useEffect(() => {
    const controle = new AbortController();
    definirCarregando(true);
    listarMeusAnuncios(token, controle.signal)
      .then((resposta) => definirAnuncios(resposta.anuncios))
      .catch((erro: Error) => { if (erro.name !== "AbortError") definirAviso(erro.message); })
      .finally(() => { if (!controle.signal.aborted) definirCarregando(false); });
    return () => controle.abort();
  }, [token]);

  useEffect(() => {
    if (!menuAberto) return;
    function fecharMenuAoClicarFora(evento: PointerEvent) {
      const alvo = evento.target;
      if (alvo instanceof Element && alvo.closest(".anuncios-mais-wrap")) return;
      definirMenuAberto(null);
    }
    document.addEventListener("pointerdown", fecharMenuAoClicarFora);
    return () => document.removeEventListener("pointerdown", fecharMenuAoClicarFora);
  }, [menuAberto]);

  const anunciosDisponiveis = anuncios.filter((anuncio) => !(anuncio.status === "ENCERRADO" && anuncio.renovadoParaId));
  const quantidade = (status: StatusAnuncio) => anunciosDisponiveis.filter((anuncio) => anuncio.status === status).length;
  const anunciosVisiveis = anunciosDisponiveis.filter((anuncio) => anuncio.status === abaAtual);

  async function publicar(anuncio: AnuncioApi) {
    definirAviso("");
    definirNotificacao(null);
    definirAcaoEmCurso(anuncio.id);
    try {
      const atualizado = await publicarMeuAnuncio(token, anuncio.id);
      definirAnuncios((atuais) => atuais.map((item) => item.id === atualizado.id ? atualizado : item));
      definirAbaAtual("ATIVO");
      definirNotificacao({
        variante: "sucesso",
        titulo: "Anúncio publicado",
        mensagem: "Seu anúncio foi publicado com sucesso."
      });
    } catch (erro) {
      definirNotificacao({
        variante: "erro",
        titulo: "Não foi possível publicar o anúncio",
        mensagem: erro instanceof Error ? erro.message : "Tente novamente em instantes."
      });
    } finally {
      definirAcaoEmCurso(null);
    }
  }
  async function encerrar(anuncio: AnuncioApi) {
    definirAviso("");
    definirNotificacao(null);
    definirAcaoEmCurso(anuncio.id);
    try {
      const atualizado = await encerrarMeuAnuncio(token, anuncio.id);
      definirAnuncios((atuais) => atuais.map((item) => item.id === atualizado.id ? atualizado : item));
      definirAbaAtual("ENCERRADO");
      definirMenuAberto(null);
      definirNotificacao({
        variante: "sucesso",
        titulo: "Anúncio encerrado",
        mensagem: "Seu anúncio foi encerrado com sucesso."
      });
    } catch (erro) {
      definirAviso(erro instanceof Error ? erro.message : "Não foi possível encerrar o anúncio.");
    } finally {
      definirAcaoEmCurso(null);
    }
  }

  async function renovar(anuncio: AnuncioApi) {
    definirAviso("");
    definirNotificacao(null);
    definirAcaoEmCurso(anuncio.id);
    try {
      const novo = await renovarMeuAnuncio(token, anuncio.id);
      definirAnuncios((atuais) => [...atuais.map((item) => item.id === anuncio.id ? { ...item, renovadoParaId: novo.id } : item), novo]);
      definirAbaAtual("ATIVO");
      definirMenuAberto(null);
      definirNotificacao({
        variante: "sucesso",
        titulo: "Anúncio renovado",
        mensagem: "Seu anúncio foi renovado com sucesso."
      });
    } catch (erro) {
      definirAviso(erro instanceof Error ? erro.message : "Não foi possível renovar o anúncio.");
    } finally {
      definirAcaoEmCurso(null);
    }
  }

  return <section className="painel-pagina anuncios-pagina" aria-labelledby="anuncios-titulo">
    <header className="anuncios-cabecalho">
      <div><h1 id="anuncios-titulo">Anúncios</h1><p>Gerencie, edite e acompanhe seus anúncios na Tribo Sonora</p></div>
      <Botao variante="primario" className="anuncios-criar" onClick={aoCriarAnuncio}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
        Criar novo anúncio
      </Botao>
    </header>

    <section className="anuncios-lista" aria-labelledby="anuncios-lista-titulo">
      <div className="anuncios-lista-cabecalho">
        <h2 id="anuncios-lista-titulo">Todos os anúncios</h2>
        <div className="anuncios-abas" role="tablist" aria-label="Situação dos anúncios">
          {abasAnuncios.map((aba) => <button key={aba.status} type="button" role="tab" aria-selected={abaAtual === aba.status} className={abaAtual === aba.status ? "ativa" : ""} onClick={() => { definirAbaAtual(aba.status); definirMenuAberto(null); definirAviso(""); }}>
            {aba.rotulo} ({quantidade(aba.status)})
          </button>)}
        </div>
      </div>

      <div className="anuncios-itens" role="tabpanel" aria-label={rotuloStatus(abaAtual)}>
        {carregando ? <p className="anuncios-vazio">Carregando seus anúncios...</p> : anunciosVisiveis.length ? anunciosVisiveis.map((anuncio) => {
          const diasRestantes = anuncio.expiraEm ? Math.max(0, Math.ceil((Date.parse(anuncio.expiraEm) - Date.now()) / 86400000)) : null;
          return <article className="anuncios-item" key={anuncio.id}>
            <strong className="anuncios-item-titulo">{anuncio.titulo}</strong>
            {abaAtual !== "RASCUNHO" && <div className="anuncios-item-situacao">
              {abaAtual === "ATIVO" ? <>Vence em:<strong>{diasRestantes === null ? "—" : `${diasRestantes} dias`}</strong></> : <>Situação:<strong className="encerrado">Encerrado</strong></>}
            </div>}
            <div className={`anuncios-item-acoes${abaAtual === "RASCUNHO" ? " ui-painel-acoes-rascunho" : ""}`}>
              {abaAtual !== "ENCERRADO" && <button type="button" className="anuncios-editar" onClick={() => aoEditarAnuncio(anuncio.id, abaAtual)}>Editar</button>}
              {abaAtual === "RASCUNHO" && <button type="button" className="anuncios-publicar" disabled={acaoEmCurso === anuncio.id} onClick={() => void publicar(anuncio)}>{acaoEmCurso === anuncio.id ? "Publicando..." : "Publicar"}</button>}
              {abaAtual !== "RASCUNHO" && <div className="anuncios-mais-wrap">
                <button type="button" className="anuncios-mais" aria-label={`Mais opções para ${anuncio.titulo}`} aria-haspopup="menu" aria-expanded={menuAberto === anuncio.id} onClick={() => definirMenuAberto(menuAberto === anuncio.id ? null : anuncio.id)}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.7" /><circle cx="12" cy="12" r="1.7" /><circle cx="19" cy="12" r="1.7" /></svg>
                </button>
                {menuAberto === anuncio.id && <div className="anuncios-menu" role="menu">
                  {abaAtual === "ATIVO" ? <>
                    <button type="button" role="menuitem" className="anuncios-menu-opcao-secundaria" disabled>Destacar anúncio</button>
                    <button type="button" role="menuitem" disabled={acaoEmCurso === anuncio.id} onClick={() => void encerrar(anuncio)}>{acaoEmCurso === anuncio.id ? "Encerrando..." : "Encerrar anúncio"}</button>
                  </> : <button type="button" role="menuitem" className="anuncios-menu-opcao-secundaria" disabled={acaoEmCurso === anuncio.id || Boolean(anuncio.renovadoParaId)} onClick={() => void renovar(anuncio)}>{acaoEmCurso === anuncio.id ? "Renovando..." : "Renovar anúncio"}</button>}
                </div>}
              </div>}
            </div>
          </article>;
        }) : <p className="anuncios-vazio">{mensagensSemAnuncios[abaAtual]}</p>}
      </div>
    </section>
    <p className="anuncios-feedback" role="status" aria-live="polite">{aviso}</p>
    {notificacao && <PopupNotificacao
      variante={notificacao.variante}
      titulo={notificacao.titulo}
      mensagem={notificacao.mensagem}
      textoBotao="Fechar"
      aoFechar={() => definirNotificacao(null)}
    />}
  </section>;
}

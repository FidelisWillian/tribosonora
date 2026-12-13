import { useEffect, useState } from "react";
import { Botao } from "../../shared/design-system";
import { FormularioEvento, type DadosEventoFormulario } from "./eventForm";
import "./userEvents.css";

type EstadoEvento = "Ativos" | "Encerrados" | "Cancelados" | "Rascunhos";
type EventoDemonstrativo = DadosEventoFormulario & {
  id: number;
  diasAteEvento?: number;
  estado: EstadoEvento;
};

const eventosIniciais: EventoDemonstrativo[] = [
  { id: 1, titulo: "Noite do Rock Autoral", local: "Galpão Aurora", cidade: "Curitiba", uf: "PR", inicio: "20:00", termino: "23:30", diasAteEvento: 18, estado: "Ativos" },
  { id: 2, titulo: "Festival de Música Autoral", local: "Teatro da Vila", cidade: "Curitiba", uf: "PR", inicio: "16:00", termino: "23:45", diasAteEvento: 42, estado: "Ativos" },
  { id: 3, titulo: "Jam Session – Roda de Músicos", local: "Estúdio Som Livre", cidade: "Curitiba", uf: "PR", inicio: "19:00", termino: "22:30", diasAteEvento: 30, estado: "Ativos" },
  { id: 4, titulo: "Show Acústico de Domingo", local: "Casa de Cultura", cidade: "Curitiba", uf: "PR", inicio: "18:00", termino: "21:00", estado: "Encerrados" },
  { id: 5, titulo: "Sarau Musical", local: "Espaço Cultural", cidade: "Curitiba", uf: "PR", inicio: "19:00", termino: "22:00", estado: "Rascunhos" }
];

const abasEventos: EstadoEvento[] = ["Ativos", "Encerrados", "Cancelados", "Rascunhos"];

export function EventosUsuario() {
  const [eventos, definirEventos] = useState(eventosIniciais);
  const [abaAtual, definirAbaAtual] = useState<EstadoEvento>("Ativos");
  const [menuAberto, definirMenuAberto] = useState<number | null>(null);
  const [eventoEditando, definirEventoEditando] = useState<number | "novo" | null>(null);
  const [aviso, definirAviso] = useState("");
  const quantidade = (estado: EstadoEvento) => eventos.filter((evento) => evento.estado === estado).length;
  const eventosVisiveis = eventos.filter((evento) => evento.estado === abaAtual);

  useEffect(() => {
    if (eventoEditando === null) return;
    function fecharComEscape(evento: KeyboardEvent) {
      if (evento.key === "Escape") definirEventoEditando(null);
    }
    window.addEventListener("keydown", fecharComEscape);
    return () => window.removeEventListener("keydown", fecharComEscape);
  }, [eventoEditando]);

  function abrirEditor(evento?: EventoDemonstrativo) {
    definirMenuAberto(null);
    definirEventoEditando(evento?.id ?? "novo");
  }

  function salvarEvento(dados: DadosEventoFormulario) {
    if (eventoEditando === "novo") {
      const novoEvento: EventoDemonstrativo = { ...dados, id: Date.now(), estado: "Rascunhos" };
      definirEventos((atuais) => [...atuais, novoEvento]);
      definirAbaAtual("Rascunhos");
      definirAviso("Evento salvo como rascunho nesta demonstração local.");
    } else {
      definirEventos((atuais) => atuais.map((evento) => evento.id === eventoEditando ? { ...evento, ...dados } : evento));
      definirAviso("Evento atualizado nesta demonstração local.");
    }
    definirEventoEditando(null);
  }

  function alterarEstado(evento: EventoDemonstrativo, estado: EstadoEvento) {
    definirEventos((atuais) => atuais.map((item) => item.id === evento.id ? { ...item, estado } : item));
    definirMenuAberto(null);
    definirAbaAtual(estado);
    definirAviso(estado === "Cancelados" ? "" : `Evento movido para ${estado.toLocaleLowerCase("pt-BR")} nesta demonstração local.`);
  }

  return <section className="painel-pagina eventos-pagina" aria-labelledby="eventos-titulo">
    <header className="eventos-cabecalho">
      <div><h1 id="eventos-titulo">Rolê da cidade</h1><p>Descubra e divulgue shows e eventos musicais que acontecem na sua cidade.</p></div>
      <Botao variante="primario" className="eventos-cadastrar" onClick={() => abrirEditor()}><span aria-hidden="true">＋</span> Cadastrar evento</Botao>
    </header>

    <section className="eventos-lista" aria-labelledby="eventos-lista-titulo">
      <div className="eventos-lista-cabecalho">
        <h2 id="eventos-lista-titulo">Todos os eventos</h2>
        <div className="eventos-abas" role="tablist" aria-label="Situação dos eventos">
          {abasEventos.map((aba) => <button key={aba} type="button" role="tab" aria-selected={abaAtual === aba} className={abaAtual === aba ? "ativa" : ""} onClick={() => { definirAbaAtual(aba); definirMenuAberto(null); definirAviso(""); }}>
            {aba} ({quantidade(aba)})
          </button>)}
        </div>
      </div>

      <div className="eventos-itens" role="tabpanel" aria-label={abaAtual}>
        {eventosVisiveis.length ? eventosVisiveis.map((evento) => <article className="eventos-item" key={evento.id}>
          <div className="eventos-item-info"><strong className="eventos-item-titulo">{evento.titulo}</strong><span className="eventos-item-local">{evento.local} · {evento.cidade} - {evento.uf}</span><span className="eventos-item-horario">Início: {evento.inicio} · Fim: {evento.termino}</span></div>
          <div className="eventos-item-situacao">{evento.estado === "Ativos" ? <>Acontece em<strong>{evento.diasAteEvento} dias</strong></> : <>Situação<strong className={evento.estado === "Cancelados" ? "cancelado" : evento.estado === "Encerrados" ? "encerrado" : "rascunho"}>{evento.estado === "Rascunhos" ? "Rascunho" : evento.estado === "Encerrados" ? "Encerrado" : "Cancelado"}</strong></>}</div>
          {evento.estado !== "Cancelados" && <div className={`eventos-item-acoes${evento.estado === "Rascunhos" ? " ui-painel-acoes-rascunho" : ""}`}>
            <button type="button" className="eventos-editar" onClick={() => abrirEditor(evento)}>{evento.estado === "Encerrados" ? "Ver evento" : "Editar"}</button>
            {evento.estado === "Rascunhos" ? <button type="button" className="eventos-publicar" onClick={() => alterarEstado(evento, "Ativos")}>Publicar</button> : <div className="eventos-mais-wrap">
              <button type="button" className="eventos-mais" aria-label={`Mais opções para ${evento.titulo}`} aria-haspopup="menu" aria-expanded={menuAberto === evento.id} onClick={() => definirMenuAberto(menuAberto === evento.id ? null : evento.id)}>•••</button>
              {menuAberto === evento.id && <div className="eventos-menu" role="menu">
                {evento.estado === "Ativos" && <button type="button" role="menuitem" className="perigo" onClick={() => alterarEstado(evento, "Cancelados")}>Cancelar evento</button>}
                {evento.estado === "Encerrados" && <button type="button" role="menuitem" onClick={() => alterarEstado(evento, "Ativos")}>Reativar evento</button>}
              </div>}
            </div>}
          </div>}
        </article>) : <p className="eventos-vazio">{abaAtual === "Cancelados" ? "Você não tem eventos cancelados." : `Você ainda não tem eventos ${abaAtual.toLocaleLowerCase("pt-BR")}.`}</p>}
      </div>
    </section>
    <p className="eventos-feedback" role="status" aria-live="polite">{aviso}</p>

    {eventoEditando !== null && <div className="ui-formulario-modal-fundo" data-bloqueia-rolagem onMouseDown={(evento) => { if (evento.target === evento.currentTarget) definirEventoEditando(null); }}>
      <section className="eventos-modal" role="dialog" aria-modal="true" aria-labelledby="eventos-modal-titulo">
        <header className="ui-formulario-modal-cabecalho">
          <div><h2 id="eventos-modal-titulo">{eventoEditando === "novo" ? "Cadastrar evento" : "Editar evento"}</h2><p>Tribo Sonora · Rolê da Cidade</p></div>
          <button type="button" className="ui-formulario-modal-fechar" aria-label="Fechar formulário de evento" onClick={() => definirEventoEditando(null)} autoFocus>
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m6 6 12 12M18 6 6 18" /></svg>
          </button>
        </header>
        <FormularioEvento inicial={eventos.find((evento) => evento.id === eventoEditando)} aoSalvar={salvarEvento} aoFechar={() => definirEventoEditando(null)} />
      </section>
    </div>}
  </section>;
}

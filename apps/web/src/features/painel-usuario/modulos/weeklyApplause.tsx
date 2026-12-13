import { useState } from "react";
import { Botao } from "../../../shared/design-system";
import { CartaoModulo } from "./moduleComponents";
import { FormularioInscricaoMusica } from "./musicEntryForm";

type EstadoParticipacao = "Ativos" | "Cancelados" | "Encerrados" | "Rascunhos";
type Participacao = { id: number; musica: string; estilo: string; estado: EstadoParticipacao; detalhes?: FormData };
const participacoesIniciais: Participacao[] = [
  { id: 1, musica: "Minha canção autoral", estilo: "Rock", estado: "Ativos" },
  { id: 2, musica: "Canção de estrada", estilo: "MPB", estado: "Encerrados" },
  { id: 3, musica: "Som da madrugada", estilo: "Pop", estado: "Encerrados" }
];

export function MaisAplaudidosUsuario() {
  const [participacoes, definirParticipacoes] = useState(participacoesIniciais);
  const [aba, definirAba] = useState<EstadoParticipacao>("Ativos");
  const [formularioAberto, definirFormularioAberto] = useState(false);
  const [participacaoEditando, definirParticipacaoEditando] = useState<number | null>(null);
  const [reinscricaoDe, definirReinscricaoDe] = useState<Participacao>();
  const [aviso, definirAviso] = useState("");
  const [menuAberto, definirMenuAberto] = useState<number | null>(null);
  const contagem = (estado: EstadoParticipacao) => participacoes.filter((item) => item.estado === estado).length;
  function fecharFormulario() {
    definirParticipacaoEditando(null);
    definirReinscricaoDe(undefined);
    definirFormularioAberto(false);
  }
  function inscrever(detalhes: FormData) {
    const musica = String(detalhes.get("musica")).trim();
    const estilo = detalhes.getAll("estilos").join(", ") || "Sem estilo informado";
    if (participacaoEditando !== null) {
      definirParticipacoes((atuais) => atuais.map((item) => item.id === participacaoEditando ? { ...item, musica, estilo, detalhes } : item));
      definirAviso("Participação atualizada nesta demonstração local.");
    } else {
      definirParticipacoes((atuais) => [...atuais, { id: Date.now(), musica, estilo, detalhes, estado: "Rascunhos" }]);
      definirAba("Rascunhos"); definirAviso("Inscrição salva como rascunho nesta demonstração local.");
    }
    fecharFormulario();
  }
  function editarParticipacao(item: Participacao) { definirParticipacaoEditando(item.id); definirFormularioAberto(true); }
  function alterar(item: Participacao, estado: EstadoParticipacao) {
    definirParticipacoes((atuais) => atuais.map((p) => p.id === item.id ? { ...p, estado } : p));
    definirAba(estado); definirMenuAberto(null); definirAviso(`Participação movida para ${estado.toLocaleLowerCase("pt-BR")} nesta demonstração local.`);
  }
  const abasContest = ["Ativos", "Cancelados", "Encerrados", "Rascunhos"] as const;
  const vazio: Record<EstadoParticipacao, string> = {
    Ativos: "Você não tem participações ativas nesta edição.",
    Cancelados: "Você não tem participações canceladas nesta edição.",
    Encerrados: "Suas participações encerradas aparecerão aqui.",
    Rascunhos: "Você ainda não tem inscrições em rascunho.",
  };
  const visiveis = participacoes.filter((item) => item.estado === aba);

  return <section className="painel-pagina modulo-pagina painel-aplaudidos" aria-label="Mais Aplaudidos">
    <header className="modulo-cabecalho">
      <div>
        <h1>Mais Aplaudidos da Semana</h1>
        <p>Inscreva sua música autoral e participe da disputa semanal da comunidade.</p>
        <details className="painel-aplaudidos-intro">
          <summary>Saiba mais</summary>
          <div>
            <p>Você tem uma música autoral? Mostre seu trabalho para a comunidade Tribo Sonora!</p>
            <p>Inscreva sua música, compartilhe com outros músicos e fãs e participe da disputa semanal para conquistar aplausos e ganhar destaque na comunidade.</p>
            <p><strong>Sua música pode ser a próxima a conquistar o topo!</strong></p>
          </div>
        </details>
      </div>
      <Botao variante="primario" className="modulo-botao-acao painel-aplaudidos-inscrever" onClick={() => definirFormularioAberto(true)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
        Inscrever música
      </Botao>
    </header>

    <CartaoModulo titulo="Minhas participações" classe="modulo-lista painel-aplaudidos-lista">
      <div className="modulo-lista-corpo">
        <div className="modulo-abas modulo-abas-lista" role="tablist" aria-label="Situação das participações">
          {abasContest.map((item) => <button type="button" role="tab" aria-selected={aba === item} className={aba === item ? "ativa" : ""} key={item} onClick={() => { definirAba(item); definirAviso(""); definirMenuAberto(null); }}>{item} ({contagem(item)})</button>)}
        </div>
        <div role="tabpanel" aria-label={aba}>
          {visiveis.length ? visiveis.map((item) => {
            const rascunho = item.estado === "Rascunhos";
            const ativa = item.estado === "Ativos";
            return <article className="modulo-linha modulo-contest-linha" key={item.id}>
              <div className="modulo-linha-info"><strong>{item.musica}</strong><span>0 aplausos</span></div>
              {!rascunho && <div className="modulo-linha-status"><span>Situação</span><strong className={ativa ? "" : "situacao-inativa"}>{ativa ? "Em votação" : item.estado === "Cancelados" ? "Cancelada" : "Encerrada"}</strong></div>}
              <div className={rascunho ? "modulo-linha-acoes ui-painel-acoes-rascunho" : "modulo-linha-acoes"}>
                {!rascunho && <button type="button" className="modulo-botao-contorno" disabled title="Compartilhamento ainda indisponível">Divulgar</button>}
                <button type="button" className="modulo-botao-contorno" onClick={() => editarParticipacao(item)}>Editar</button>
                {rascunho ? <button type="button" className="modulo-botao-contorno painel-aplaudidos-publicar" onClick={() => alterar(item, "Ativos")}>Publicar</button> : <div className="modulo-mais-wrap">
                  <button type="button" className="modulo-mais" aria-label={`Mais opções para ${item.musica}`} aria-haspopup="menu" aria-expanded={menuAberto === item.id} onClick={() => definirMenuAberto(menuAberto === item.id ? null : item.id)}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.7" /><circle cx="12" cy="12" r="1.7" /><circle cx="19" cy="12" r="1.7" /></svg>
                  </button>
                  {menuAberto === item.id && <div className="modulo-menu" role="menu">
                    {ativa ? <button type="button" role="menuitem" className="opcao-cancelar" onClick={() => alterar(item, "Cancelados")}>Cancelar participação</button>
                      : item.estado === "Cancelados" ? <button type="button" role="menuitem" onClick={() => alterar(item, "Ativos")}>Reativar participação</button>
                      : <button type="button" role="menuitem" onClick={() => { definirMenuAberto(null); definirReinscricaoDe(item); definirFormularioAberto(true); }}>Inscrever novamente</button>}
                  </div>}
                </div>}
              </div>
            </article>;
          }) : <p className="modulo-vazio">{vazio[aba]}</p>}
        </div>
      </div>
    </CartaoModulo>
    <p className="modulo-aviso" role="status">{aviso}</p>
    {formularioAberto && <FormularioInscricaoMusica inicial={reinscricaoDe ?? participacoes.find((item) => item.id === participacaoEditando)} novaInscricao={participacaoEditando === null} aoSalvar={inscrever} aoFechar={fecharFormulario} />}
  </section>;
}

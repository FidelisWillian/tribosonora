import { useState, type FormEvent } from "react";
import { Botao } from "../../../shared/design-system";
import { CabecalhoModulo, CartaoModulo } from "./moduleComponents";

type EstadoParticipacao = "Ativos" | "Cancelados" | "Encerrados" | "Rascunhos";
type Participacao = { id: number; musica: string; estilo: string; estado: EstadoParticipacao };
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
  const [aviso, definirAviso] = useState("");
  const [titulo, definirTitulo] = useState("");
  const [estilo, definirEstilo] = useState("");
  const [menuAberto, definirMenuAberto] = useState<number | null>(null);
  const contagem = (estado: EstadoParticipacao) => participacoes.filter((item) => item.estado === estado).length;
  function inscrever(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (participacaoEditando !== null) {
      definirParticipacoes((atuais) => atuais.map((item) => item.id === participacaoEditando ? { ...item, musica: titulo.trim(), estilo: estilo.trim() || "Sem estilo informado" } : item));
      definirAviso("Participação atualizada nesta demonstração local.");
    } else {
      definirParticipacoes((atuais) => [...atuais, { id: Date.now(), musica: titulo.trim(), estilo: estilo.trim() || "Sem estilo informado", estado: "Rascunhos" }]);
      definirAba("Rascunhos"); definirAviso("Inscrição salva como rascunho nesta demonstração local.");
    }
    definirParticipacaoEditando(null); definirFormularioAberto(false); definirTitulo(""); definirEstilo("");
  }
  function editarParticipacao(item: Participacao) { definirParticipacaoEditando(item.id); definirTitulo(item.musica); definirEstilo(item.estilo); definirFormularioAberto(true); }
  function alterar(item: Participacao, estado: EstadoParticipacao) {
    definirParticipacoes((atuais) => atuais.map((p) => p.id === item.id ? { ...p, estado } : p));
    definirAba(estado); definirMenuAberto(null); definirAviso(`Participação movida para ${estado.toLocaleLowerCase("pt-BR")} nesta demonstração local.`);
  }
  const visiveis = participacoes.filter((item) => item.estado === aba);
  return <section className="painel-pagina modulo-pagina" aria-label="Mais Aplaudidos">
    <CabecalhoModulo titulo="Mais Aplaudidos da Semana" descricao="Inscreva sua música autoral e participe da disputa semanal da comunidade." acao={<Botao variante="primario" className="modulo-botao-acao" onClick={() => definirFormularioAberto(true)}><span aria-hidden="true">＋</span> Inscrever música</Botao>} />
    <details className="modulo-guia"><summary><span><strong>Você tem uma música autoral?</strong><small>Mostre seu trabalho para a comunidade Tribo Sonora!</small></span><b aria-hidden="true">⌄</b></summary><div><p>Inscreva sua música, compartilhe com outros músicos e fãs e participe da disputa semanal para conquistar aplausos e ganhar destaque na comunidade. Sua música pode ser a próxima a conquistar o topo!</p><p>As inscrições e a votação serão conectadas ao sistema na próxima etapa.</p></div></details>
    <CartaoModulo titulo="Minhas participações" classe="modulo-lista">
      <div className="modulo-lista-corpo"><div className="modulo-abas modulo-abas-lista" role="tablist" aria-label="Situação das participações">{(["Ativos", "Cancelados", "Encerrados", "Rascunhos"] as const).map((item) => <button type="button" role="tab" aria-selected={aba === item} className={aba === item ? "ativa" : ""} key={item} onClick={() => { definirAba(item); definirAviso(""); definirMenuAberto(null); }}>{item} ({contagem(item)})</button>)}</div>
        {visiveis.length ? visiveis.map((item) => <article className="modulo-linha modulo-contest-linha" key={item.id}><div className="modulo-linha-info"><strong>{item.musica}</strong><span>{item.estilo}</span><small>Mais Aplaudidos da Semana · Inscrição demonstrativa</small></div><div className="modulo-linha-status"><span>Situação</span><strong>{item.estado === "Ativos" ? "Em votação" : item.estado === "Rascunhos" ? "Rascunho" : item.estado === "Cancelados" ? "Cancelada" : "Encerrada"}</strong></div><div className="modulo-linha-acoes"><button type="button" className="modulo-botao-contorno" onClick={() => editarParticipacao(item)}>Editar</button><div className="modulo-mais-wrap"><button type="button" className="modulo-mais" aria-label={`Mais opções para ${item.musica}`} aria-expanded={menuAberto === item.id} onClick={() => definirMenuAberto(menuAberto === item.id ? null : item.id)}>•••</button>{menuAberto === item.id && <div className="modulo-menu" role="menu">{item.estado === "Ativos" ? <button type="button" role="menuitem" onClick={() => alterar(item, "Cancelados")}>Cancelar inscrição</button> : item.estado === "Rascunhos" ? <button type="button" role="menuitem" onClick={() => alterar(item, "Ativos")}>Enviar inscrição</button> : <button type="button" role="menuitem" onClick={() => alterar(item, "Ativos")}>Reativar inscrição</button>}</div>}</div></div></article>) : <p className="modulo-vazio">{aba === "Cancelados" ? "Você não tem inscrições canceladas." : `Você ainda não tem inscrições ${aba.toLocaleLowerCase("pt-BR")}.`}</p>}
      </div>
    </CartaoModulo>
    <p className="modulo-aviso" role="status">{aviso}</p>
    {formularioAberto && <div className="modulo-modal-fundo" onMouseDown={(e) => { if (e.target === e.currentTarget) { definirFormularioAberto(false); definirParticipacaoEditando(null); } }}><section className="modulo-modal" role="dialog" aria-modal="true" aria-labelledby="contest-form-title"><button className="modulo-modal-fechar" aria-label="Fechar" onClick={() => { definirFormularioAberto(false); definirParticipacaoEditando(null); }}>×</button><h2 id="contest-form-title">{participacaoEditando === null ? "Inscrever música" : "Editar participação"}</h2><p>Preencha os dados da sua participação. As alterações ficam apenas nesta demonstração.</p><form onSubmit={inscrever}><label>Nome da música<input required value={titulo} onChange={(e) => definirTitulo(e.target.value)} /></label><label>Estilo musical<input value={estilo} onChange={(e) => definirEstilo(e.target.value)} /></label><label>Link da música<input type="url" placeholder="https://" /></label><div className="modulo-form-acoes"><Botao variante="contorno" onClick={() => { definirFormularioAberto(false); definirParticipacaoEditando(null); }}>Cancelar</Botao><Botao variante="primario" type="submit">{participacaoEditando === null ? "Salvar rascunho" : "Salvar alterações"}</Botao></div></form></section></div>}
  </section>;
}

import { Link, useLocation } from "react-router";
import { IconeRede } from "./socialIcon";
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { categoriasHomepage, idCategoriasCidade, idCategoriasNacionais } from "./homepageCategories";
import { categoriasNacionais } from "./categoriasNacionais";
import { categoriasCidade } from "./categoriasCidade";
import { Botao, CabecalhoMusik, MarcaMusik } from "../../shared/design-system";
import "./homepage.css";

type Props = {
  onEntrar: () => void;
  usuario?: { nomeCompleto: string; codigoAvatar: string };
  aoAbrirPainel?: () => void;
  aoAbrirPerfil?: () => void;
  aoSair?: () => void;
  popupClavesInicialAberto: boolean;
  aoFecharPopupClaves: () => void;
};

type OpcaoSeletor = { valor: string; texto: string };

type SeletorProps = {
  rotulo: string;
  icone: string;
  valor: string;
  opcoes: OpcaoSeletor[];
  aoAlterar: (valor: string) => void;
  desabilitado?: boolean;
};

const localidadesRole = [
  { uf: "AC", estado: "Acre", cidade: "Rio Branco" },
  { uf: "AL", estado: "Alagoas", cidade: "Maceió" },
  { uf: "AP", estado: "Amapá", cidade: "Macapá" },
  { uf: "AM", estado: "Amazonas", cidade: "Manaus" },
  { uf: "BA", estado: "Bahia", cidade: "Salvador" },
  { uf: "CE", estado: "Ceará", cidade: "Fortaleza" },
  { uf: "DF", estado: "Distrito Federal", cidade: "Brasília" },
  { uf: "ES", estado: "Espírito Santo", cidade: "Vitória" },
  { uf: "GO", estado: "Goiás", cidade: "Goiânia" },
  { uf: "MA", estado: "Maranhão", cidade: "São Luís" },
  { uf: "MT", estado: "Mato Grosso", cidade: "Cuiabá" },
  { uf: "MS", estado: "Mato Grosso do Sul", cidade: "Campo Grande" },
  { uf: "MG", estado: "Minas Gerais", cidade: "Belo Horizonte" },
  { uf: "PA", estado: "Pará", cidade: "Belém" },
  { uf: "PB", estado: "Paraíba", cidade: "João Pessoa" },
  { uf: "PR", estado: "Paraná", cidade: "Curitiba" },
  { uf: "PE", estado: "Pernambuco", cidade: "Recife" },
  { uf: "PI", estado: "Piauí", cidade: "Teresina" },
  { uf: "RJ", estado: "Rio de Janeiro", cidade: "Rio de Janeiro" },
  { uf: "RN", estado: "Rio Grande do Norte", cidade: "Natal" },
  { uf: "RS", estado: "Rio Grande do Sul", cidade: "Porto Alegre" },
  { uf: "RO", estado: "Rondônia", cidade: "Porto Velho" },
  { uf: "RR", estado: "Roraima", cidade: "Boa Vista" },
  { uf: "SC", estado: "Santa Catarina", cidade: "Florianópolis" },
  { uf: "SP", estado: "São Paulo", cidade: "São Paulo" },
  { uf: "SE", estado: "Sergipe", cidade: "Aracaju" },
  { uf: "TO", estado: "Tocantins", cidade: "Palmas" },
];

const estilosMusicais = ["Todos os estilos", "MPB", "Pop", "Rock", "Sertanejo", "Samba/Pagode", "Gospel", "Blues", "Eletrônica", "Forró", "Reggae", "Jazz", "Outro"];
const periodosEventos = ["Este fim de semana", "Hoje", "Amanhã", "Próximos 7 dias", "Escolher período..."];

function opcoesDe(valores: string[]): OpcaoSeletor[] {
  return valores.map((valor) => ({ valor, texto: valor }));
}

function SeletorHomepage({ rotulo, icone, valor, opcoes, aoAlterar, desabilitado = false }: SeletorProps) {
  const [aberto, definirAberto] = useState(false);
  const [posicao, definirPosicao] = useState<{ left: number; width: number; top?: number; bottom?: number; maxHeight: number }>({ left: 12, width: 280, maxHeight: 260 });
  const idMenu = useId();
  const campoRef = useRef<HTMLDivElement>(null);
  const acionadorRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!aberto) return;
    const posicionarMenu = () => {
      const campo = campoRef.current?.getBoundingClientRect();
      if (!campo) return;
      const larguraViewport = document.documentElement.clientWidth || window.innerWidth;
      const largura = Math.min(campo.width, larguraViewport - 24);
      const esquerda = Math.max(12, Math.min(campo.left, larguraViewport - largura - 12));
      const abaixo = Math.max(0, window.innerHeight - campo.bottom - 12);
      const acima = Math.max(0, campo.top - 12);
      const alturaEstimada = Math.min(260, 54 + opcoes.length * 34);
      const abrirAcima = abaixo < Math.min(190, alturaEstimada) && acima > abaixo;
      const espaco = abrirAcima ? acima : abaixo;
      definirPosicao({
        left: esquerda,
        width: largura,
        maxHeight: Math.max(120, Math.min(320, espaco || 320)),
        ...(abrirAcima
          ? { bottom: window.innerHeight - campo.top + 7, top: undefined }
          : { top: campo.bottom + 7, bottom: undefined }),
      });
    };

    posicionarMenu();
    window.addEventListener("resize", posicionarMenu);
    window.addEventListener("scroll", posicionarMenu, true);
    return () => {
      window.removeEventListener("resize", posicionarMenu);
      window.removeEventListener("scroll", posicionarMenu, true);
    };
  }, [aberto, opcoes.length]);

  useEffect(() => {
    if (!aberto) return;
    const fecharAoClicarFora = (evento: PointerEvent) => {
      const alvo = evento.target;
      if (!(alvo instanceof Node)) return;
      if (campoRef.current?.contains(alvo) || menuRef.current?.contains(alvo)) return;
      definirAberto(false);
    };
    const fecharComEscape = (evento: globalThis.KeyboardEvent) => {
      if (evento.key !== "Escape") return;
      definirAberto(false);
      acionadorRef.current?.focus();
    };
    document.addEventListener("pointerdown", fecharAoClicarFora);
    document.addEventListener("keydown", fecharComEscape);
    return () => {
      document.removeEventListener("pointerdown", fecharAoClicarFora);
      document.removeEventListener("keydown", fecharComEscape);
    };
  }, [aberto]);

  const moverFoco = (evento: KeyboardEvent<HTMLButtonElement>) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(evento.key)) return;
    evento.preventDefault();
    const botoes = Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>(".home-seletor-opcao") ?? []);
    if (!botoes.length) return;
    const indice = botoes.indexOf(evento.currentTarget);
    const proximo = evento.key === "Home" ? 0
      : evento.key === "End" ? botoes.length - 1
        : evento.key === "ArrowDown" ? (indice + 1) % botoes.length
          : (indice - 1 + botoes.length) % botoes.length;
    botoes[proximo]?.focus();
  };

  const opcaoSelecionada = opcoes.find((opcao) => opcao.valor === valor);

  return (
    <div className="home-seletor" ref={campoRef} role="group" aria-label={rotulo}>
      <span className="home-seletor-icone" aria-hidden="true">{icone}</span>
      <button
        ref={acionadorRef}
        type="button"
        className="home-seletor-acionador"
        aria-label={rotulo}
        aria-haspopup="listbox"
        aria-expanded={aberto}
        aria-controls={idMenu}
        disabled={desabilitado}
        onClick={() => definirAberto((estado) => !estado)}
        onKeyDown={(evento) => {
          if (evento.key !== "ArrowDown" && evento.key !== "ArrowUp") return;
          evento.preventDefault();
          definirAberto(true);
          window.requestAnimationFrame(() => menuRef.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus());
        }}
      >
        <span className="home-seletor-valor">{opcaoSelecionada?.texto ?? opcoes[0]?.texto}</span>
        <span className="home-seletor-chevron" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" /></svg></span>
      </button>
      {aberto && createPortal(
        <div
          ref={menuRef}
          id={idMenu}
          className="home-seletor-menu"
          role="listbox"
          aria-label={rotulo}
          style={posicao}
        >
          <div className="home-seletor-menu-cabecalho">{rotulo}</div>
          <div className="home-seletor-opcoes">
            {opcoes.map((opcao) => {
              const selecionado = opcao.valor === valor;
              return (
                <button
                  key={`${opcao.valor}-${opcao.texto}`}
                  type="button"
                  className="home-seletor-opcao"
                  role="option"
                  aria-selected={selecionado}
                  onClick={() => { aoAlterar(opcao.valor); definirAberto(false); acionadorRef.current?.focus(); }}
                  onKeyDown={moverFoco}
                >
                  <span>{opcao.texto}</span>
                  <span className="home-seletor-marca" aria-hidden="true">{selecionado ? "✓" : ""}</span>
                </button>
              );
            })}
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}

function IconeGlobo() {
  return <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12"/><path d="M4 16h24M16 4c3.5 3.5 5 7.5 5 12s-1.5 8.5-5 12c-3.5-3.5-5-7.5-5-12S12.5 7.5 16 4Z"/></svg>;
}

function IconeLocalizacao() {
  return <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M25 13c0 6.1-9 15-9 15S7 19.1 7 13a9 9 0 1 1 18 0Z"/><circle cx="16" cy="13" r="3"/></svg>;
}

export function CartaoCategoria({ nome, iconeHtml, destino, ativo }: { nome: string; iconeHtml: string; destino?: string; ativo?: boolean }) {
  const qualificador = nome.match(/ (Hobby|Profissional)$/)?.[1];
  const rotulo = qualificador ? nome.slice(0, -(qualificador.length + 1)) : nome;

  const conteudo = <>
    <span className="home-categoria-icone" dangerouslySetInnerHTML={{ __html: iconeHtml }} />
    <span className="home-categoria-rotulo">
      {rotulo}
      {qualificador && <small>{qualificador}</small>}
    </span>
  </>;
  return destino ? <Link className="home-categoria home-categoria-link" aria-current={ativo ? "page" : undefined} to={destino}>{conteudo}</Link> : <article className="home-categoria">{conteudo}</article>;
}

function GrupoCategorias({ texto, grupo }: { texto: string; grupo: "nacional" | "cidade" }) {
  const itens = categoriasHomepage.filter((categoria) => categoria.grupo === grupo);
  const nacional = grupo === "nacional";
  return (
    <section className={`home-grupo home-grupo-${grupo}`} id={nacional ? idCategoriasNacionais : idCategoriasCidade}>
      <div className="home-grupo-cabecalho">
        <div>
          <h2>
            <span className="home-globo" aria-hidden="true">{nacional ? <IconeGlobo /> : <IconeLocalizacao />}</span>
            <span className="home-grupo-titulo">
              {nacional ? "Categorias disponíveis em " : "Categorias disponíveis "}
              <span>{nacional ? "todo o Brasil" : "por cidade"}</span>
            </span>
          </h2>
          <p className="home-grupo-descricao">{texto}</p>
          <details className="home-saiba-mais">
            <summary>Saiba mais</summary>
            {nacional ? <div>
              <p>Nesta área, você encontra oportunidades em todo o Brasil! Explore cursos, serviços e classificados de instrumentos e equipamentos musicais, novos ou usados. Descubra oportunidades que vão além da sua cidade e encontre recursos para desenvolver seus projetos musicais.</p>
              <p><strong>Cadastre-se na Tribo Sonora!</strong> Crie seu perfil para apresentar sua música, seus serviços ou seu negócio e ampliar suas possibilidades de ser encontrado por pessoas de diferentes regiões do país.</p>
              <p><strong>Conheça o sistema de Claves!</strong> As Claves são a moeda virtual da Tribo Sonora. Com elas, você pode dar destaque à sua música, ao seu serviço ou ao seu negócio, aumentando sua visibilidade dentro da plataforma. Participe das atividades disponíveis, conheça as formas de conquistar Claves e descubra como utilizá-las.</p>
            </div> : <div>
              <p>Nesta área, você encontra músicos, bandas, escolas de música, estúdios, profissionais e serviços ligados à música na sua cidade. Escolha uma categoria e selecione a cidade para descobrir opções próximas e encontrar pessoas e negócios do meio musical da sua região.</p>
              <p><strong>Cadastre-se na Tribo Sonora!</strong> Crie seu perfil para apresentar sua música, divulgar seus serviços ou promover seu negócio e ampliar suas possibilidades de ser encontrado por pessoas da sua cidade.</p>
              <p><strong>Dê destaque ao seu trabalho com as Claves!</strong> As Claves são a moeda virtual da Tribo Sonora. Com elas, você pode dar destaque à sua música, ao seu serviço ou ao seu negócio. Participe das atividades disponíveis, conheça as formas de conquistar Claves e descubra como utilizá-las.</p>
            </div>}
          </details>
        </div>
      </div>
      <div className="home-grade-categorias">
        {itens.map((categoria, indice) => {
          const local = categoriasCidade.find(({ atalho }) => atalho === categoria.href);
          const destino = nacional ? categoriasNacionais.find(({ atalho }) => atalho === categoria.href)?.rota : local && `/cidade/${local.slug}`;
          return <CartaoCategoria key={`${categoria.href}-${indice}`} nome={categoria.nome} iconeHtml={categoria.iconeHtml} destino={destino} />;
        })}
      </div>
    </section>
  );
}

function PopupClavesInicial({ abertoInicialmente, aoFechar }: { abertoInicialmente: boolean; aoFechar: () => void }) {
  const [aberto, definirAberto] = useState(abertoInicialmente);
  const botaoFecharRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!aberto) return;
    const focoAnterior = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const fecharComEscape = (evento: globalThis.KeyboardEvent) => {
      if (evento.key === "Escape") {
        definirAberto(false);
        aoFechar();
      }
    };

    botaoFecharRef.current?.focus({ preventScroll: true });
    document.addEventListener("keydown", fecharComEscape);
    return () => {
      document.removeEventListener("keydown", fecharComEscape);
      focoAnterior?.focus({ preventScroll: true });
    };
  }, [aberto, aoFechar]);

  if (!aberto) return null;

  const fechar = () => {
    definirAberto(false);
    aoFechar();
  };

  return (
    <div className="home-claves-overlay is-open" role="dialog" aria-modal="true" aria-labelledby="home-claves-dialog-title" data-bloqueia-rolagem>
      <section className="home-claves-dialog summary-view" aria-label="Resumo do sistema de Claves">
        <h2 className="home-claves-card-title" id="home-claves-dialog-title">Sistema de Claves!</h2>
        <button ref={botaoFecharRef} className="home-claves-close" type="button" aria-label="Fechar janela de Claves" onClick={fechar}><span aria-hidden="true">×</span></button>
        <div className="home-claves-summary-image-wrap">
          <div className="claves-neon-summary">
            <div className="claves-neon-brandline">
              <div className="claves-neon-clef" aria-hidden="true">𝄞</div>
              <h2 className="claves-neon-title">CLAVES</h2>
            </div>
            <p className="claves-neon-kicker">Aprimore seu perfil e eventos com as Claves!</p>
            <p className="claves-neon-intro">Elas são moedas virtuais para destacar sua presença, eventos e músicas. Ganhe Claves facilmente:</p>
            <div className="claves-neon-rewards">
              <div className="claves-neon-reward">
                <span className="claves-neon-number">1.</span>
                <span className="claves-neon-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7.4 11.8 12 5.4c.7-1 2.2-.7 2.5.4.1.5 0 .9-.3 1.3l-2 3h4.7c1.5 0 2.4 1.5 1.7 2.8l-3.6 6.3c-.6 1-1.6 1.6-2.8 1.6H8.8c-1.6 0-2.8-1.3-2.8-2.8v-4.4c0-.7.5-1.4 1.4-1.8Z"/><path d="m5 12.5-2.2 2.2v5.1h3.4M9.1 8.3 8 10M5.8 6.2 7 7.6M13.8 2.8v2M17.5 4.7l-1.2 1.4"/></svg></span>
                <div className="claves-neon-reward-copy"><strong>+2 Claves</strong><small>Por aplauso</small></div>
              </div>
              <div className="claves-neon-reward">
                <span className="claves-neon-number">2.</span>
                <span className="claves-neon-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18M8 15l2.3 2.3L16 12"/></svg></span>
                <div className="claves-neon-reward-copy"><strong>+10 Claves</strong><small>Indicar novo evento no Rolê da Cidade</small></div>
              </div>
              <div className="claves-neon-reward">
                <span className="claves-neon-number">3.</span>
                <span className="claves-neon-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="9" cy="7" r="4"/><path d="M2.5 21v-1.5A5.5 5.5 0 0 1 8 14h2.5M18 13v8M14 17h8"/></svg></span>
                <div className="claves-neon-reward-copy"><strong>+50 Claves</strong><small>Indicar novo membro para a comunidade</small></div>
              </div>
              <div className="claves-neon-reward">
                <span className="claves-neon-number">4.</span>
                <span className="claves-neon-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 3h8v3c0 3.8-1.8 6-4 6s-4-2.2-4-6V3Z"/><path d="M8 5H4v2c0 3 2 5 5 5M16 5h4v2c0 3-2 5-5 5M12 12v4M8 21h8M10 16h4l2 5H8l2-5Z"/><path d="m12 5 .9 1.6 1.8.3-1.3 1.2.3 1.8-1.7-.9-1.7.9.3-1.8-1.3-1.2 1.8-.3L12 5Z"/></svg></span>
                <div className="claves-neon-reward-copy"><strong>+250 Claves</strong><small>Música mais aplaudida “Evento Semanal”</small></div>
              </div>
            </div>
            <p className="claves-neon-footer">Veja mais detalhes após efetuar seu cadastro.</p>
            <MarcaMusik className="claves-neon-brand" estatica mostrarTagline={false} />
          </div>
        </div>
      </section>
    </div>
  );
}

export function Homepage({ onEntrar, usuario, aoAbrirPainel, aoAbrirPerfil, aoSair, popupClavesInicialAberto, aoFecharPopupClaves }: Props) {
  const { hash, state } = useLocation();
  const voltarParaCategorias = hash === `#${idCategoriasNacionais}` || hash === `#${idCategoriasCidade}`;
  const voltarAoTopo = (state as { voltarAoTopo?: boolean } | null)?.voltarAoTopo === true;

  useLayoutEffect(() => {
    if (voltarParaCategorias) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    else if (voltarAoTopo) window.scrollTo({ top: 0, behavior: "instant" });
  }, [hash, voltarParaCategorias, voltarAoTopo]);
  const [menuContaAberto, definirMenuContaAberto] = useState(false);
  const contaRef = useRef<HTMLDivElement>(null);
  const contaBotaoRef = useRef<HTMLButtonElement>(null);
  const idMenuConta = useId();
  const primeiroNome = usuario?.nomeCompleto.trim().split(/\s+/)[0] ?? "";
  const [ufSelecionada, definirUfSelecionada] = useState("PR");
  const [cidadeSelecionada, definirCidadeSelecionada] = useState("Curitiba - PR");
  const [estiloSelecionado, definirEstiloSelecionado] = useState("Todos os estilos");
  const [periodoSelecionado, definirPeriodoSelecionado] = useState("Este fim de semana");
  const [estiloConcursoSelecionado, definirEstiloConcursoSelecionado] = useState("Todos os estilos");
  const localidadeSelecionada = localidadesRole.find((localidade) => localidade.uf === ufSelecionada);
  const opcoesEstado = localidadesRole.map((localidade) => ({ valor: localidade.uf, texto: localidade.estado }));
  const opcoesCidade: OpcaoSeletor[] = localidadeSelecionada
    ? [
      { valor: "", texto: "Selecione uma cidade" },
      { valor: `${localidadeSelecionada.cidade} - ${localidadeSelecionada.uf}`, texto: localidadeSelecionada.cidade },
    ]
    : [{ valor: "", texto: "Selecione primeiro um estado" }];

  useEffect(() => {
    if (!menuContaAberto) return;
    const fecharAoClicarFora = (evento: PointerEvent) => {
      if (evento.target instanceof Node && !contaRef.current?.contains(evento.target)) definirMenuContaAberto(false);
    };
    const fecharComEscape = (evento: globalThis.KeyboardEvent) => {
      if (evento.key !== "Escape") return;
      definirMenuContaAberto(false);
      contaBotaoRef.current?.focus();
    };
    document.addEventListener("pointerdown", fecharAoClicarFora);
    document.addEventListener("keydown", fecharComEscape);
    return () => {
      document.removeEventListener("pointerdown", fecharAoClicarFora);
      document.removeEventListener("keydown", fecharComEscape);
    };
  }, [menuContaAberto]);

  return (
    <div className="homepage">
      <CabecalhoMusik className="home-cabecalho" hrefMarca="#inicio">
        {usuario ? (
          <div className="home-conta" ref={contaRef}>
            <button ref={contaBotaoRef} type="button" className="home-conta-botao" aria-expanded={menuContaAberto} aria-haspopup="menu" aria-controls={idMenuConta} onClick={() => definirMenuContaAberto((aberto) => !aberto)}>
              <span className="home-conta-avatar"><span aria-hidden="true">{primeiroNome.charAt(0).toLocaleUpperCase("pt-BR")}</span><img src={`/imagens/avatares/${usuario.codigoAvatar || "onda-sonora"}.webp`} alt="" onError={(evento) => { evento.currentTarget.style.display = "none"; }} /></span>
              <span className="home-conta-nome">{primeiroNome}</span>
              <svg className="home-conta-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
            </button>
            {menuContaAberto && <div className="home-conta-menu" id={idMenuConta} role="menu" aria-label="Menu da conta">
              <button type="button" role="menuitem" onClick={() => { definirMenuContaAberto(false); aoAbrirPainel?.(); }}>Painel de Usuário</button>
              <button type="button" role="menuitem" onClick={() => { definirMenuContaAberto(false); aoAbrirPerfil?.(); }}>Meu perfil</button>
              <button type="button" role="menuitem" onClick={() => { definirMenuContaAberto(false); aoSair?.(); }}>Sair</button>
            </div>}
          </div>
        ) : <Botao variante="contorno" className="home-botao-entrar" onClick={onEntrar}>Entrar</Botao>}
      </CabecalhoMusik>

      <main id="inicio">
        <section className="home-destaques" aria-label="Descobrir música">
          <section className="home-painel home-role">
            <h1>Rolê da<br/><span>Cidade</span></h1>
            <p>Descubra onde tem música ao vivo perto de você.</p>
            <div className="home-filtros">
              <SeletorHomepage
                rotulo="Estado"
                icone="⌖"
                valor={ufSelecionada}
                opcoes={opcoesEstado}
                aoAlterar={(uf) => { definirUfSelecionada(uf); definirCidadeSelecionada(""); }}
              />
              <SeletorHomepage
                rotulo="Cidade"
                icone="⌖"
                valor={cidadeSelecionada}
                opcoes={opcoesCidade}
                desabilitado={!localidadeSelecionada}
                aoAlterar={definirCidadeSelecionada}
              />
              <SeletorHomepage
                rotulo="Estilo musical"
                icone="♫"
                valor={estiloSelecionado}
                opcoes={opcoesDe(estilosMusicais)}
                aoAlterar={definirEstiloSelecionado}
              />
              <SeletorHomepage
                rotulo="Período"
                icone="▦"
                valor={periodoSelecionado}
                opcoes={opcoesDe(periodosEventos)}
                aoAlterar={definirPeriodoSelecionado}
              />
            </div>
            <Botao variante="primario" className="home-botao-gradiente">Ver eventos <span>→</span></Botao>
          </section>

          <section className="home-destaque-central" aria-label="Vitrine de destaque">
            <div className="home-foto-show" role="img" aria-label="Banda se apresentando ao vivo" />
            <div className="home-artista">
              <div className="home-artista-copy">
                <h2>Banda Vértigo</h2>
                <p>Campeã da disputa Mais Aplaudidos da Semana! A Banda Vértigo conquistou o público com seu rock autoral e garantiu o primeiro lugar na votação da comunidade. Ouça a faixa vencedora!</p>
              </div>
              <div className="home-redes" aria-label="Redes sociais da banda">
                {(["instagram", "facebook", "youtube", "whatsapp", "site"] as const).map((tipo) => <a href={`#${tipo}`} aria-label={tipo === "site" ? "Site próprio" : tipo} key={tipo}><IconeRede tipo={tipo}/></a>)}
              </div>
            </div>
          </section>

          <section className="home-painel home-aplaudidos" aria-label="Mais Aplaudidos da Semana">
            <h2>Mais Aplaudidos<br/><span>da Semana</span></h2>
            <p>Descubra artistas e bandas. Aqui na Tribo Sonora, a música autoral é levada a sério!</p>
            <SeletorHomepage
              rotulo="Estilo musical do concurso"
              icone="♫"
              valor={estiloConcursoSelecionado}
              opcoes={opcoesDe(estilosMusicais)}
              aoAlterar={definirEstiloConcursoSelecionado}
            />
            <Botao variante="primario" className="home-botao-gradiente">Participar / votar <span>→</span></Botao>
          </section>
        </section>

        <section className="home-categorias" aria-label="Categorias nacionais e por cidade">
          <GrupoCategorias grupo="nacional" texto="Encontre cursos, serviços e classificados de instrumentos e equipamentos em todo o Brasil." />
          <GrupoCategorias grupo="cidade" texto="Encontre músicos, bandas, escolas, estúdios e serviços na sua cidade." />
        </section>

        <section className="home-universo">
          <h2>O universo da música em um só lugar</h2>
          <p className="home-universo-sub">Descubra eventos, conheça artistas e encontre oportunidades no mundo da música.</p>
          <div className="home-universo-grade">
            <article><span aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M24.5 7.5a6.2 6.2 0 0 1 8 9.3L18.1 31.2a6.2 6.2 0 0 1-8.8-8.8L24.5 7.5Z"/><path d="m21.2 10.8 8 8M8.1 27.1l4.8 4.8M15.2 20.4l4.4 4.4"/></svg></span><div><h3>Descubra artistas</h3><p>Conheça músicos, cantores e bandas (autoral/hobby) de diferentes estilos e regiões do Brasil.</p></div></article>
            <article><span aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M22.8 5.7 30 12.9 26.8 16l-7.2-7.2z"/><path d="m20.5 10.3-8.9 8.9a7 7 0 0 0-6 11.7 7 7 0 0 0 11.7-6l8.9-8.9"/><path d="m10.4 23.2 6.4 6.4M22.8 14.5l2.7 2.7"/></svg></span><div><h3>Garimpe equipamentos</h3><p>Encontre instrumentos e equipamentos usados anunciados pela comunidade.</p></div></article>
            <article><span aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M5 17v6M11 11v18M17 5v30M23 12v16M29 8v24M35 16v8"/></svg></span><div><h3>Dê visibilidade ao seu som</h3><p>Divulgue sua música e descubra oportunidades para apresentar seu trabalho.</p></div></article>
          </div>
        </section>
      </main>
      <footer className="home-rodape">© {new Date().getFullYear()} Tribo Sonora</footer>
      <PopupClavesInicial abertoInicialmente={popupClavesInicialAberto && !voltarParaCategorias} aoFechar={aoFecharPopupClaves} />
    </div>
  );
}


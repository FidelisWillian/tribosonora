import { useEffect, useState, type ReactNode } from "react";
import type { UsuarioAutenticado } from "../autenticacao/userLoginService";
import { PerfilUsuario } from "../perfil-usuario/userProfile";
import { AnunciosUsuario } from "./userAds";
import { CriarAnuncioModal } from "./createAdModal";
import { EventosUsuario } from "./userEvents";
import { ConfiguracoesUsuario, ConvidarUsuario, FavoritosUsuario, MaisAplaudidosUsuario, MensagensUsuario, MeusFasUsuario, RepertorioUsuario, SouFaUsuario } from "./userDashboardModules";
import type { DadosPerfilUsuario } from "../perfil-usuario/userProfileService";
import { formatarClaves, obterSaldoClaves } from "./referralApiService";
import { contarMeusAnunciosAtivos } from "./advertisementApiService";
import { Botao, CabecalhoMusik, MenuPainelMobile } from "../../shared/design-system";
import "./userDashboard.css";

type TelaUsuario = "painel" | "perfil" | "anuncios" | "eventos" | "aplaudidos" | "convidar" | "mensagens" | "favoritos" | "fas" | "soufa" | "repertorio" | "configuracoes";
type PropriedadesPainel = { usuario: UsuarioAutenticado; telaInicial?: TelaUsuario; criarAnuncioAberto: boolean; anuncioId?: string; abaAnunciosInicial?: "ATIVO" | "ENCERRADO" | "RASCUNHO"; aoEditarAnuncio: (id: string, aba: "ATIVO" | "ENCERRADO" | "RASCUNHO") => void; aoAbrirCriacaoAnuncio: () => void; aoFecharCriacaoAnuncio: () => void; aoSalvarCriacaoAnuncio: () => void; aoAbrirTela: (tela: TelaUsuario) => void; aoSair: () => void; aoVoltarHome: () => void; aoAtualizarPerfil: (perfil: Pick<DadosPerfilUsuario, "nomeCompleto" | "codigoAvatar">) => void; aoDesativarConta: () => void };
type IconePainel = "painel" | "anuncios" | "eventos" | "aplausos" | "convidar" | "mensagens" | "favoritos" | "fas" | "soufa" | "perfil" | "repertorio" | "configuracoes" | "claves";

function Icone({ tipo, children }: { tipo: IconePainel; children?: ReactNode }) {
  const desenhos: Record<IconePainel, ReactNode> = {
    painel: <g><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V21h13V9.5"/><path d="M9 21v-7h6v7"/></g>,
    anuncios: <g><path d="m3 11 12-5v12L3 13z"/><path d="M15 9.5c3 0 5-1.5 6-3v12c-1-1.5-3-3-6-3"/><path d="m6 14 2 7h4l-2-6"/></g>,
    eventos: <g><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/><path d="m12 12 1.2 2.4 2.6.4-1.9 1.8.4 2.6-2.3-1.2-2.3 1.2.4-2.6-1.9-1.8 2.6-.4z"/></g>,
    aplausos: <g><path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4v2a4 4 0 0 0 4 4M16 6h4v2a4 4 0 0 1-4 4"/><path d="M12 13v4M8 21h8M10 17h4v4h-4z"/></g>,
    convidar: <g><circle cx="9" cy="7.5" r="3.5"/><path d="M2.5 20v-1.5A5.5 5.5 0 0 1 8 13h2"/><path d="M18 11v8M14 15h8"/></g>,
    mensagens: <g><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-4-.9L3 21l1.9-4.6a9 9 0 0 1-.9-4A8.5 8.5 0 0 1 12.5 4H13a8.5 8.5 0 0 1 8 7.5z"/><path d="M8 12h.01M12 12h.01M16 12h.01"/></g>,
    favoritos: <g><path d="M20.8 8.7c0 5.2-8.8 11-8.8 11S3.2 13.9 3.2 8.7A4.7 4.7 0 0 1 12 6.2a4.7 4.7 0 0 1 8.8 2.5Z"/></g>,
    fas: <g><path d="M16 21v-1.5a4.5 4.5 0 0 0-4.5-4.5h-3A4.5 4.5 0 0 0 4 19.5V21"/><circle cx="10" cy="7" r="3.5"/><path d="M17 11a3.5 3.5 0 1 0-1-6.8M17 15h1a4 4 0 0 1 4 4v2"/></g>,
    soufa: <g><path d="M12 20.5s-8-4.8-8-10.2A4.3 4.3 0 0 1 12 8a4.3 4.3 0 0 1 8 2.3c0 5.4-8 10.2-8 10.2Z"/><path d="M8.5 12.2h7"/></g>,
    perfil: <g><circle cx="12" cy="7.5" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2z"/></g>,
    repertorio: <g><path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></g>,
    configuracoes: <g><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.6.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.6-.9l-1.7.6-1.4-2.4L7.5 15a8 8 0 0 1 0-1.9l-1.4-1.2 1.4-2.4 1.7.6a8 8 0 0 1 1.6-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.6.9l1.7-.6 1.4 2.4-1.4 1.2a8 8 0 0 1-.1 1.9Z"/></g>,
    claves: <g><path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></g>
  };
  return <svg className="painel-icone-svg ui-painel-menu-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">{children ?? desenhos[tipo]}</svg>;
}

function IconeMenu({ tipo }: { tipo: IconePainel }) {
  return <span className="painel-menu-icone"><Icone tipo={tipo}/></span>;
}

const navegacao: { nome: string; icone: IconePainel; chave: string }[] = [
  { nome: "Painel", icone: "painel", chave: "panel" },
  { nome: "Anúncios", icone: "anuncios", chave: "ads" },
  { nome: "Rolê da cidade", icone: "eventos", chave: "events" },
  { nome: "Mais Aplaudidos", icone: "aplausos", chave: "contests" },
  { nome: "Convidar", icone: "convidar", chave: "invite" },
  { nome: "Mensagens", icone: "mensagens", chave: "messages" },
  { nome: "Favoritos", icone: "favoritos", chave: "favorites" },
  { nome: "Meus fãs", icone: "fas", chave: "fans" },
  { nome: "Sou fã", icone: "soufa", chave: "soufa" },
  { nome: "Meu perfil", icone: "perfil", chave: "profile" },
  { nome: "Repertório", icone: "repertorio", chave: "repertoire" },
  { nome: "Configurações", icone: "configuracoes", chave: "settings" }
];

const metricas: { nome: string; valor: string; icone: "claves" | "tabela" | "calendario" | "taca" | "carta" | "fas" | "aplauso" | "repertorio" }[] = [
  { nome: "Claves disponíveis", valor: "—", icone: "claves" },
  { nome: "Anúncios ativos", valor: "—", icone: "tabela" },
  { nome: "Rolê da cidade", valor: "3", icone: "calendario" },
  { nome: "Mais Aplaudidos", valor: "1", icone: "taca" },
  { nome: "Mensagens não lidas", valor: "2", icone: "carta" },
  { nome: "Meus fãs", valor: "128", icone: "fas" },
  { nome: "Aplausos recebidos", valor: "347", icone: "aplauso" },
  { nome: "Repertório", valor: "2", icone: "repertorio" }
];

function IconeMetrica({ icone }: { icone: (typeof metricas)[number]["icone"] }) {
  if (icone === "claves" || icone === "repertorio") return <span aria-hidden="true">♫</span>;
  if (icone === "tabela") return <span aria-hidden="true">▤</span>;
  if (icone === "carta") return <span aria-hidden="true">✉</span>;
  if (icone === "fas") return <Icone tipo="fas"/>;
  if (icone === "taca") return <Icone tipo="aplausos"><g><path d="M8 4h8v4a4 4 0 0 1-8 0V4Z"/><path d="M8 6H4v2a4 4 0 0 0 4 4M16 6h4v2a4 4 0 0 1-4 4M12 12v5M8 21h8M10 17h4"/></g></Icone>;
  if (icone === "calendario") return <Icone tipo="eventos"><g><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h3M8 17h6"/></g></Icone>;
  if (icone === "aplauso") return <Icone tipo="aplausos"><g><path d="M6.2 13.2V8.1a1.25 1.25 0 0 1 2.5 0v3.1-5.5a1.25 1.25 0 0 1 2.5 0v5.1-6.1a1.25 1.25 0 0 1 2.5 0v6.1-3.9a1.25 1.25 0 0 1 2.5 0v6a5.2 5.2 0 0 1-5.2 5.2h-.7a4.8 4.8 0 0 1-3.9-2l-2.6-3.7a1.5 1.5 0 0 1 2.4-1.8l1.9 2.1"/><path d="m4 4-1.2-1.2M2.3 8H1M18.8 4 20 2.8M21 8h2"/></g></Icone>;
  return <Icone tipo="repertorio"/>;
}

function Guia({ titulo, resumo, children }: { titulo: string; resumo: string; children: ReactNode }) {
  return (
    <details className="painel-guia">
      <summary>
        <i className="painel-guia-icone" aria-hidden="true"><Icone tipo="claves" /></i>
        <span><strong>{titulo}</strong><small>{resumo}</small></span>
        <svg className="painel-guia-seta" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      </summary>
      <div className="painel-guia-conteudo">{children}</div>
    </details>
  );
}

const recompensasClaves = [
  { titulo: "Participe", descricao: "Aplauda músicas na seção ‘Mais Aplaudidos’.", condicao: "Por aplauso válido", valor: 2, icone: "aplauso" },
  { titulo: "Colabore", descricao: "Cadastre um evento válido no Rolê da Cidade.", condicao: "Por evento válido", valor: 10, icone: "calendario" },
  { titulo: "Traga gente", descricao: "Traga novos membros para a comunidade.", condicao: "Por novo membro válido", valor: 50, icone: "convidar" },
  { titulo: "Brilhe", descricao: "Seja campeão de ‘Mais Aplaudidos da Semana’.", condicao: "Prêmio do campeão", valor: 250, icone: "taca" },
] as const;

const destaquesClaves = [
  { titulo: "Destaque na categoria", descricao: "Sua música, banda, trabalho ou negócio fica por 5 dias no destaque principal da categoria, visível para pessoas de todo o Brasil.", valor: 250, icone: "●" },
  { titulo: "Destaque na home", descricao: "Sua música, banda, trabalho ou negócio fica por 5 dias no espaço central da página inicial, visível para pessoas de todo o Brasil.", valor: 500, icone: "◎" },
  { titulo: "Destaque Premium", descricao: "Seu anúncio ganha prioridade nos resultados, aumentando as chances de ser encontrado por quem procura seu trabalho.", valor: 100, icone: "↑" },
] as const;

export function PainelUsuario({ usuario, telaInicial = "painel", criarAnuncioAberto, anuncioId, abaAnunciosInicial, aoEditarAnuncio, aoAbrirCriacaoAnuncio, aoFecharCriacaoAnuncio, aoSalvarCriacaoAnuncio, aoAbrirTela, aoSair, aoVoltarHome, aoAtualizarPerfil, aoDesativarConta }: PropriedadesPainel) {
  const [usuarioAtual, definirUsuarioAtual] = useState(usuario);
  const [saldoClaves, definirSaldoClaves] = useState("—");
  const [anunciosAtivos, definirAnunciosAtivos] = useState("—");
  const telaAtual = telaInicial;
  const primeiroNome = usuarioAtual.nomeCompleto.trim().split(/\s+/)[0] || usuarioAtual.nomeUsuario;
  const [menuMobileAberto, definirMenuMobileAberto] = useState(false);

  useEffect(() => {
    const controle = new AbortController();
    obterSaldoClaves(usuarioAtual.token, controle.signal)
      .then((saldo) => definirSaldoClaves(formatarClaves(saldo)))
      .catch((erro: Error) => {
        if (erro.name !== "AbortError") definirSaldoClaves("—");
      });
    return () => controle.abort();
  }, [usuarioAtual.token]);

  useEffect(() => {
    const controle = new AbortController();
    contarMeusAnunciosAtivos(usuarioAtual.token, controle.signal)
      .then((quantidade) => definirAnunciosAtivos(String(quantidade)))
      .catch((erro: Error) => {
        if (erro.name !== "AbortError") definirAnunciosAtivos("0");
      });
    return () => controle.abort();
  }, [usuarioAtual.token]);

  useEffect(() => {
    document.body.classList.toggle("ui-painel-mobile-menu-aberto", menuMobileAberto);
    return () => document.body.classList.remove("ui-painel-mobile-menu-aberto");
  }, [menuMobileAberto]);

  useEffect(() => {
    function fecharComEscape(evento: KeyboardEvent) {
      if (evento.key === "Escape") definirMenuMobileAberto(false);
    }
    window.addEventListener("keydown", fecharComEscape);
    return () => window.removeEventListener("keydown", fecharComEscape);
  }, []);

  function renderizarItensMenu(mobile = false) {
    const telasPorChave: Partial<Record<string, TelaUsuario>> = { panel: "painel", ads: "anuncios", events: "eventos", contests: "aplaudidos", invite: "convidar", messages: "mensagens", favorites: "favoritos", fans: "fas", soufa: "soufa", profile: "perfil", repertoire: "repertorio", settings: "configuracoes" };
    const chaveAtiva = Object.entries(telasPorChave).find(([, tela]) => tela === telaAtual)?.[0] ?? "panel";
    return <>
      {navegacao.map((item) => <button key={item.chave} type="button" className={`ui-painel-menu-item ${item.chave === chaveAtiva ? "ativo" : ""}`} aria-current={item.chave === chaveAtiva ? "page" : undefined} onClick={() => { const tela = telasPorChave[item.chave]; if (tela) aoAbrirTela(tela); if (mobile) definirMenuMobileAberto(false); }}>
        <IconeMenu tipo={item.icone}/><span>{item.nome}</span>{mobile && <span className="ui-painel-mobile-menu-chevron" aria-hidden="true">›</span>}
      </button>)}
      <button type="button" className="painel-sair ui-painel-menu-item" onClick={aoSair}><span className="painel-menu-icone"><Icone tipo="perfil"><g><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7"/></g></Icone></span><span>Sair</span></button>
    </>;
  }

  return (
    <div className="painel-usuario">
      <div inert={criarAnuncioAberto}>
      <CabecalhoMusik className="painel-cabecalho" classeAcoes="painel-acoes-cabecalho" hrefMarca="/" aoClicarMarca={(evento) => { evento.preventDefault(); aoVoltarHome(); }}>
        <button type="button" className="ui-painel-menu-mobile-toggle" aria-label="Abrir menu do painel" aria-controls="painel-menu-mobile" aria-expanded={menuMobileAberto} onClick={() => definirMenuMobileAberto(!menuMobileAberto)}><span><i/><i/><i/></span></button>
        <Botao variante="contorno" compacto className="painel-voltar ui-painel-voltar" onClick={aoVoltarHome}>Voltar</Botao>
      </CabecalhoMusik>

      <MenuPainelMobile
        id="painel-menu-mobile"
        rotulo="Menu do painel"
        aberto={menuMobileAberto}
        aoFechar={() => definirMenuMobileAberto(false)}
        hrefMarca="/"
        aoClicarMarca={(evento) => { evento.preventDefault(); definirMenuMobileAberto(false); aoVoltarHome(); }}
      >
        {renderizarItensMenu(true)}
      </MenuPainelMobile>

      <div className="painel-layout">
        <aside className="painel-menu" aria-label="Menu do painel">{renderizarItensMenu()}</aside>
        <main className="painel-principal">
          {telaAtual === "perfil" ? <PerfilUsuario usuario={usuarioAtual} aoCancelar={() => aoAbrirTela("painel")} aoSalvar={(perfil) => { definirUsuarioAtual((anterior) => ({ ...anterior, nomeCompleto: perfil.nomeCompleto })); aoAtualizarPerfil({ nomeCompleto: perfil.nomeCompleto, codigoAvatar: perfil.codigoAvatar }); }} aoDesativarConta={aoDesativarConta} /> : telaAtual === "anuncios" ? <AnunciosUsuario token={usuarioAtual.token} abaInicial={abaAnunciosInicial} aoCriarAnuncio={aoAbrirCriacaoAnuncio} aoEditarAnuncio={aoEditarAnuncio}/> : telaAtual === "eventos" ? <EventosUsuario/> : telaAtual === "aplaudidos" ? <MaisAplaudidosUsuario/> : telaAtual === "convidar" ? <ConvidarUsuario codigoConvite={usuarioAtual.codigoUsuario} token={usuarioAtual.token}/> : telaAtual === "mensagens" ? <MensagensUsuario/> : telaAtual === "favoritos" ? <FavoritosUsuario/> : telaAtual === "fas" ? <MeusFasUsuario/> : telaAtual === "soufa" ? <SouFaUsuario/> : telaAtual === "repertorio" ? <RepertorioUsuario/> : telaAtual === "configuracoes" ? <ConfiguracoesUsuario/> : <section className="painel-pagina" aria-label="Resumo da conta">
            <div className="painel-boas-vindas">
              <div><h1>Olá, {primeiroNome}!</h1><p>Aqui está um resumo da sua conta na Tribo Sonora.</p></div>
              <Botao variante="primario" className="painel-botao-principal" onClick={aoAbrirCriacaoAnuncio}><span aria-hidden="true">＋</span> Criar novo anúncio</Botao>
            </div>

            <div className="painel-resumo-conta">
              <div className="painel-campo-resumo"><span>Nome completo</span><strong>{usuarioAtual.nomeCompleto}</strong></div>
              <div className="painel-campo-resumo"><span>Nome de usuário</span><strong>@{usuarioAtual.nomeUsuario}</strong></div>
              <div className="painel-campo-resumo painel-codigo"><span>Seu código de cadastro</span><strong id="dashboard-invite-code" className="dashboard-invite-code">{usuarioAtual.codigoUsuario}</strong></div>
              <Botao variante="contorno" className="painel-editar-perfil" onClick={() => aoAbrirTela("perfil")}>Editar perfil</Botao>
            </div>

            <div className="painel-metricas" aria-label="Resumo da conta">
              {metricas.map((metrica) => <div className="painel-metrica" key={metrica.nome}><span className="painel-metrica-icone"><IconeMetrica icone={metrica.icone}/></span><span className="painel-metrica-texto"><span>{metrica.nome}</span><strong>{metrica.icone === "claves" ? saldoClaves : metrica.nome === "Anúncios ativos" ? anunciosAtivos : metrica.valor}</strong></span></div>)}
            </div>

            <section className="painel-guias" aria-label="Guias da Tribo Sonora">
              <Guia titulo="Bora entender as Claves?" resumo="Descubra como ganhar e usar suas Claves.">
                <div className="painel-guia-intro">
                  <h3><span className="painel-guia-icone" aria-hidden="true">𝄞</span> Claves, a moeda virtual da Tribo Sonora</h3>
                  <p><strong>A Tribo Sonora é gratuita!</strong> Você participa, ajuda a comunidade a crescer e ainda ganha Claves para valorizar sua música ou seu negócio.</p>
                  <p>Aqui, quem faz a comunidade crescer é você! Cada participação, contribuição e interação ajuda a Tribo Sonora a chegar mais longe. E, para reconhecer quem faz parte desse crescimento, você ganha Claves como bonificação.</p>
                  <p>Depois, pode usar suas Claves para dar mais visibilidade aos seus anúncios, destacar sua música ou seu negócio e conquistar melhores posições no portal.</p>
                  <p><strong>Participe, ganhe Claves, faça sua música ou seu negócio chegar mais longe e ajude nossa comunidade a crescer!</strong></p>
                </div>
                <h3>Como ganhar Claves?</h3>
                <p>É simples: participe, conquiste e destaque!</p>
                <ul className="painel-guia-lista">
                  {recompensasClaves.map(({ titulo, descricao, condicao, valor, icone }, indice) => (
                    <li key={titulo}>
                      <span className="painel-guia-icone" aria-hidden="true">{icone === "convidar" ? <Icone tipo="convidar" /> : <IconeMetrica icone={icone} />}</span>
                      <div><strong>{indice + 1}. {titulo}</strong><p>{descricao}</p><small>{condicao}</small></div>
                      <b>+{valor} Claves</b>
                    </li>
                  ))}
                </ul>
                <h3><span className="painel-guia-icone" aria-hidden="true">✧</span> E depois, o que faço com elas?</h3>
                <p>Use Claves para destacar seus anúncios.</p>
                <ul className="painel-guia-lista">
                  {destaquesClaves.map(({ titulo, descricao, valor, icone }) => (
                    <li key={titulo}>
                      <span className="painel-guia-icone" aria-hidden="true">{icone}</span>
                      <div><strong>{titulo}</strong><p>{descricao}</p></div>
                      <b>{valor} Claves</b>
                    </li>
                  ))}
                </ul>
              </Guia>
              <Guia titulo="Bora entender os anúncios?" resumo="Saiba como divulgar seu trabalho e escolher o alcance do anúncio.">
                <p>A Tribo Sonora é uma comunidade criada para reunir músicos, artistas, bandas, profissionais, empresas e todos que fazem parte do universo musical, conectando pessoas de diferentes cidades e regiões do Brasil.</p><p>Aqui, quem faz música pode conhecer outros músicos, encontrar produtos, serviços e oportunidades. E quem oferece serviços, trabalha com educação musical, comercializa equipamentos ou possui um negócio ligado à música encontra um espaço para divulgar seu trabalho e ser encontrado por essa comunidade.</p><h3>Onde seu anúncio será exibido?</h3><p><strong>Brasil:</strong> escolha essa abrangência quando seu produto ou serviço puder ser oferecido, vendido ou contratado por pessoas de qualquer região do país, sem depender da sua localização. É ideal para cursos online e serviços prestados a distância. Seu anúncio será exibido no espaço Brasil da categoria correspondente.</p><p><strong>Cidade:</strong> escolha essa abrangência quando seu anúncio estiver direcionado principalmente ao público de uma cidade específica, pela localização do negócio, pela área de atendimento ou pela prestação presencial. Seu anúncio será exibido na cidade e na categoria selecionadas.</p><p><strong>Escolha a categoria que melhor representa sua atividade e a abrangência que deseja alcançar. Na Tribo Sonora, todos podem se conectar, compartilhar oportunidades e fortalecer a comunidade musical!</strong></p>
              </Guia>
              <Guia titulo="Bora entender o Rolê da Cidade?" resumo="Descubra, divulgue e compartilhe eventos da sua cidade.">
                <p>O Rolê da Cidade é um espaço criado para reunir, em um só lugar, os eventos e as atrações musicais que acontecem nas cidades brasileiras.</p><p>Você pode divulgar um show que sua banda vai realizar, um evento em que vai participar ou uma programação que acontecerá no seu estabelecimento comercial. Mas não precisa ser o organizador para contribuir!</p><p>Se você encontrar na internet um show, festival, apresentação ou outro evento musical que vai acontecer na sua cidade, também poderá cadastrá-lo na Tribo Sonora para que outras pessoas conheçam e possam participar.</p><p>A ideia é simples: cada pessoa compartilha aquilo que sabe, divulga o que está acontecendo e ajuda a manter a comunidade informada.</p><p>Assim, músicos, artistas, estabelecimentos e todos os apaixonados por música colaboram para construir uma agenda cada vez mais completa, aproximando pessoas e valorizando a cena musical de cada cidade.</p><p><strong>O Rolê da Cidade é de todos. Encontrou um evento interessante? Compartilhe com a comunidade!</strong></p>
              </Guia>
              <Guia titulo="Bora entender os Mais Aplaudidos da Semana?" resumo="Conheça a música autoral e descubra como participar.">
                <p>Este espaço foi criado para valorizar a música autoral e dar visibilidade aos artistas que compartilham suas criações com a comunidade Tribo Sonora.</p><p>Aqui, em vez de curtidas, temos <strong>aplausos</strong>! Qualquer pessoa pode ouvir as músicas participantes e aplaudir aquelas de que mais gostar. As músicas com maior número de aplausos ganham destaque e reconhecimento na comunidade.</p><h3>Como funciona?</h3><p><strong>Período de aplausos:</strong> começa domingo, às 22h, e termina sexta-feira, às 22h. Durante esse período, todos podem ouvir as músicas e aplaudir suas favoritas.</p><p><strong>As mais aplaudidas:</strong> ao final do período, as músicas com maior número de aplausos serão reconhecidas na edição da semana.</p><p><strong>Destaque na home:</strong> a música campeã fica em destaque na página inicial da Tribo Sonora de sexta-feira, às 22h, até domingo, às 22h. O destaque fica no card central, com espaço para os links das redes sociais do artista e para ouvir a faixa.</p><h3>Divulgue sua música e convide a comunidade!</h3><p>Compartilhe seu trabalho, convide amigos e fortaleça a comunidade musical. Na Tribo Sonora, a música autoral ganha voz, espaço e reconhecimento!</p>
              </Guia>
            </section>
          </section>}
        </main>
      </div>
      </div>
      {criarAnuncioAberto && <CriarAnuncioModal token={usuarioAtual.token} anuncioId={anuncioId} aoFechar={aoFecharCriacaoAnuncio} aoSalvar={aoSalvarCriacaoAnuncio} />}
    </div>
  );
}





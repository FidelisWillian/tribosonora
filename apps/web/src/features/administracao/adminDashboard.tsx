import { useEffect, useState, type ReactNode } from "react";
import { obterTotalUsuarios } from "./adminDashboardService";
import { Botao, CabecalhoMusik, MarcaMusik, MenuPainelMobile } from "../../shared/design-system";
import "./adminDashboard.css";

type PropriedadesPainelAdmin = { token: string; aoSair: () => void };

type SecaoAdmin = {
  nome: string;
  desenho: ReactNode;
  ativa?: boolean;
};

const secoes: SecaoAdmin[] = [
  { nome: "Painel", ativa: true, desenho: <><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V21h13V9.5"/><path d="M9 21v-7h6v7"/></> },
  { nome: "Anúncios", desenho: <><path d="m3 11 12-5v12L3 13z"/><path d="M15 9.5c3 0 5-1.5 6-3v12c-1-1.5-3-3-6-3"/><path d="m6 14 2 7h4l-2-6"/></> },
  { nome: "Rolê da Cidade", desenho: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/><path d="m12 12 1.2 2.4 2.6.4-1.9 1.8.4 2.6-2.3-1.2-2.3 1.2.4-2.6-1.9-1.8 2.6-.4z"/></> },
  { nome: "Robô do Rolê da Cidade", desenho: <><rect x="4" y="7" width="16" height="12" rx="3"/><path d="M12 3v4M8 12h.01M16 12h.01M9 16h6M2 12h2M20 12h2"/></> },
  { nome: "Mais Aplaudidos", desenho: <><path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4v2a4 4 0 0 0 4 4M16 6h4v2a4 4 0 0 1-4 4M12 13v4M8 21h8M10 17h4v4h-4z"/></> },
  { nome: "Vitrines", desenho: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 4v5M16 4v5M7 14h4M7 17h7"/></> },
  { nome: "Usuários", desenho: <><circle cx="12" cy="7.5" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2z"/></> },
  { nome: "Definições", desenho: <><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.6.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.6-.9l-1.7.6-1.4-2.4L7.5 15a8 8 0 0 1 0-1.9l-1.4-1.2 1.4-2.4 1.7.6a8 8 0 0 1 1.6-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.6.9l1.7-.6 1.4 2.4-1.4 1.2a8 8 0 0 1-.1 1.9Z"/></> }
];

const indicadores: { nome: string; icone: string; metrica?: "usuarios" }[] = [
  { nome: "Total de usuários cadastrados", icone: "♙", metrica: "usuarios" },
  { nome: "Anúncios ativos", icone: "▤" },
  { nome: "Denúncias pendentes", icone: "⚑" },
  { nome: "Anúncios próximos do vencimento", icone: "◷" }
];

export function AdminDashboard({ token, aoSair }: PropriedadesPainelAdmin) {
  const [totalUsuarios, definirTotalUsuarios] = useState<number | null>(null);
  const [menuMobileAberto, definirMenuMobileAberto] = useState(false);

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

  useEffect(() => {
    let ativo = true;
    obterTotalUsuarios(token)
      .then((total) => { if (ativo) definirTotalUsuarios(total); })
      .catch(() => { if (ativo) definirTotalUsuarios(null); });
    return () => { ativo = false; };
  }, [token]);
  return (
    <div className="painel-admin">
      <CabecalhoMusik className="painel-admin-cabecalho" classeAcoes="painel-admin-acoes-cabecalho">
        <button type="button" className="ui-painel-menu-mobile-toggle" aria-label="Abrir menu administrativo" aria-controls="painel-admin-menu-mobile" aria-expanded={menuMobileAberto} onClick={() => definirMenuMobileAberto(!menuMobileAberto)}><span><i/><i/><i/></span></button>
        <Botao variante="contorno" className="painel-admin-voltar ui-painel-voltar" onClick={aoSair}>Voltar</Botao>
      </CabecalhoMusik>
      <MenuPainelMobile id="painel-admin-menu-mobile" rotulo="Menu administrativo" aberto={menuMobileAberto} aoFechar={() => definirMenuMobileAberto(false)}>
        {secoes.map((secao) => (
          <button key={secao.nome} type="button" className={"painel-admin-item ui-painel-menu-item " + (secao.ativa ? "ativo" : "")} disabled={!secao.ativa} aria-current={secao.ativa ? "page" : undefined}>
            <span className="painel-menu-icone"><svg className="painel-admin-icone-menu ui-painel-menu-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g>{secao.desenho}</g></svg></span>
            <span>{secao.nome}</span><span className="ui-painel-mobile-menu-chevron" aria-hidden="true">›</span>
          </button>
        ))}
        <button className="painel-admin-sair ui-painel-menu-item" type="button" onClick={aoSair}>
          <span className="painel-menu-icone"><svg className="painel-admin-icone-menu ui-painel-menu-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7"/></svg></span>
          <span>Sair</span><span className="ui-painel-mobile-menu-chevron" aria-hidden="true">›</span>
        </button>
      </MenuPainelMobile>
      <div className="painel-admin-corpo">
        <aside className="painel-admin-menu" aria-label="Menu administrativo">
          <div className="painel-admin-identidade">
            <MarcaMusik className="painel-admin-identidade-marca" estatica mostrarTagline={false} />
            <small>Administração</small>
          </div>
          <nav aria-label="Seções administrativas">
            {secoes.map((secao) => (
              <button key={secao.nome} type="button" className={`painel-admin-item ui-painel-menu-item ${secao.ativa ? "ativo" : ""}`} disabled={!secao.ativa} aria-current={secao.ativa ? "page" : undefined}>
                <span className="painel-menu-icone"><svg className="painel-admin-icone-menu ui-painel-menu-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g>{secao.desenho}</g></svg></span>
                <span>{secao.nome}</span>
              </button>
            ))}
          </nav>
          <button className="painel-admin-sair ui-painel-menu-item" type="button" onClick={aoSair}>
            <svg className="painel-admin-icone-menu ui-painel-menu-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7"/></svg>
            <span>Sair</span>
          </button>
        </aside>
        <main className="painel-admin-conteudo">
          <section aria-labelledby="painel-admin-titulo">
            <div className="painel-admin-titulo ui-painel-titulo">
              <h1 id="painel-admin-titulo">Painel administrativo</h1>
              <p>Visão geral do funcionamento do Musik.</p>
            </div>
            <div className="painel-admin-indicadores" aria-label="Indicadores administrativos">
              {indicadores.map((indicador) => (
                <article className="painel-admin-indicador" key={indicador.nome}>
                  <span className="painel-admin-indicador-icone" aria-hidden="true">{indicador.icone}</span>
                  <div><small>{indicador.nome}</small><strong>{indicador.metrica === "usuarios" && totalUsuarios !== null ? totalUsuarios.toLocaleString("pt-BR") : "—"}</strong></div>
                </article>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}






import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate, useParams } from "react-router";
import { Homepage } from "../features/inicio/homepage";
import { CategoriaNacional } from "../features/inicio/categoriaNacional";
import { CategoriasPorCidade } from "../features/inicio/categoriasPorCidade";
import { categoriasNacionais } from "../features/inicio/categoriasNacionais";
import { CadastroUsuario } from "../features/cadastro-usuario/userRegistration";
import { LoginUsuario } from "../features/autenticacao/userLogin";
import type { UsuarioAutenticado } from "../features/autenticacao/userLoginService";
import { PainelUsuario } from "../features/painel-usuario/userDashboard";
import { AdminDashboard } from "../features/administracao/adminDashboard";
import { obterPerfilUsuario } from "../features/perfil-usuario/userProfileService";
import { EVENTO_SESSAO_INVALIDA } from "../shared/authenticatedFetch";

const CHAVE_SESSAO = "musik-sessao-autenticada";

function tokenAindaValido(token: string): boolean {
  try {
    const parte = token.split(".")[0];
    const base64 = parte.replace(/-/g, "+").replace(/_/g, "/");
    const dados = JSON.parse(window.atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="))) as { exp?: unknown };
    return typeof dados.exp === "number" && dados.exp > Date.now();
  } catch {
    return false;
  }
}

function restaurarSessao(): UsuarioAutenticado | null {
  if (typeof window === "undefined") return null;
  try {
    const conteudo = window.sessionStorage.getItem(CHAVE_SESSAO);
    if (!conteudo) return null;
    const usuario = JSON.parse(conteudo) as Partial<UsuarioAutenticado>;
    const valido = typeof usuario.idUsuario === "string" &&
      typeof usuario.nomeCompleto === "string" &&
      typeof usuario.nomeUsuario === "string" &&
      typeof usuario.codigoUsuario === "string" &&
      typeof usuario.administrador === "boolean" &&
      typeof usuario.token === "string" && tokenAindaValido(usuario.token);
    if (valido) return usuario as UsuarioAutenticado;
  } catch {
    // Uma sessão corrompida será removida abaixo.
  }
  try {
    window.sessionStorage.removeItem(CHAVE_SESSAO);
  } catch {
    // O armazenamento pode estar bloqueado pelas configurações do navegador.
  }
  return null;
}

function salvarSessao(usuario: UsuarioAutenticado | null): void {
  try {
    if (usuario) window.sessionStorage.setItem(CHAVE_SESSAO, JSON.stringify(usuario));
    else window.sessionStorage.removeItem(CHAVE_SESSAO);
  } catch {
    // A interface continua funcionando enquanto a página permanecer aberta.
  }
}

export function Aplicacao() {
  const navegar = useNavigate();
  const localizacao = useLocation();
  const [usuarioAutenticado, definirUsuarioAutenticado] = useState<UsuarioAutenticado | null>(restaurarSessao);
  const [codigoAvatar, definirCodigoAvatar] = useState("onda-sonora");
  const [popupClavesInicialAberto, definirPopupClavesInicialAberto] = useState(true);

  const aoSair = useCallback(() => {
    salvarSessao(null);
    definirUsuarioAutenticado(null);
    definirCodigoAvatar("onda-sonora");
    navegar("/", { replace: true, state: null });
  }, [navegar]);

  useEffect(() => {
    window.addEventListener(EVENTO_SESSAO_INVALIDA, aoSair);
    return () => window.removeEventListener(EVENTO_SESSAO_INVALIDA, aoSair);
  }, [aoSair]);

  useEffect(() => {
    if (!usuarioAutenticado || usuarioAutenticado.administrador) {
      definirCodigoAvatar("onda-sonora");
      return;
    }
    definirCodigoAvatar("onda-sonora");
    let ativo = true;
    obterPerfilUsuario(usuarioAutenticado.idUsuario, usuarioAutenticado.token)
      .then((perfil) => { if (ativo) definirCodigoAvatar(perfil.codigoAvatar); })
      .catch(() => { if (ativo) definirCodigoAvatar("onda-sonora"); });
    return () => { ativo = false; };
  }, [usuarioAutenticado?.idUsuario, usuarioAutenticado?.token, usuarioAutenticado?.administrador]);


  const aoConcluirDesativacao = () => {
    salvarSessao(null);
    window.location.replace("/");
  };

  const paginaInicial = (
    <Homepage
      onEntrar={() => navegar("/entrar")}
      usuario={usuarioAutenticado ? { nomeCompleto: usuarioAutenticado.nomeCompleto, codigoAvatar } : undefined}
      aoAbrirPainel={() => navegar(usuarioAutenticado?.administrador ? "/admin" : "/painel")}
      aoAbrirPerfil={() => navegar("/painel/perfil")}
      aoSair={aoSair}
      popupClavesInicialAberto={popupClavesInicialAberto}
      aoFecharPopupClaves={() => definirPopupClavesInicialAberto(false)}
    />
  );

  const estadoNavegacao = localizacao.state as { from?: string } | null;
  const caminhoSolicitado = estadoNavegacao?.from;
  const aoAutenticar = (usuario: UsuarioAutenticado) => {
    salvarSessao(usuario);
    definirUsuarioAutenticado(usuario);
    const destino = usuario.administrador
      ? "/admin"
      : caminhoSolicitado?.startsWith("/painel") ? caminhoSolicitado : "/painel";
    navegar(destino, { replace: true, state: null });
  };

  const rotasPainel = { painel: "/painel", perfil: "/painel/perfil", anuncios: "/painel/anuncios", eventos: "/painel/role", aplaudidos: "/painel/mais-aplaudidos", convidar: "/painel/convidar", mensagens: "/painel/mensagens", favoritos: "/painel/favoritos", fas: "/painel/meus-fas", soufa: "/painel/sou-fa", repertorio: "/painel/repertorio", configuracoes: "/painel/configuracoes" } as const;
  const abaAnunciosNavegacao = (localizacao.state as { abaAnunciosInicial?: "ATIVO" | "ENCERRADO" | "RASCUNHO" } | null)?.abaAnunciosInicial;
  const paginaPainel = (telaInicial: keyof typeof rotasPainel, criarAnuncioAberto = false, anuncioId?: string) => {
    const origemModal = (localizacao.state as { retorno?: string } | null)?.retorno;
    const retornoModal = origemModal === "/painel/anuncios" ? "/painel/anuncios" : "/painel";
    if (!usuarioAutenticado) {
      return <Navigate to="/entrar" replace state={{ from: localizacao.pathname }} />;
    }
    if (usuarioAutenticado.administrador) return <Navigate to="/admin" replace />;
    return (
      <PainelUsuario
        usuario={usuarioAutenticado}
        telaInicial={telaInicial}
        criarAnuncioAberto={criarAnuncioAberto}
        anuncioId={anuncioId}
        aoEditarAnuncio={(id, aba) => navegar("/painel/anuncios/" + encodeURIComponent(id) + "/editar", { state: { retorno: localizacao.pathname, abaAnunciosInicial: aba } })}
        aoAbrirCriacaoAnuncio={() => navegar("/painel/anuncios/novo", { state: { retorno: localizacao.pathname } })}
        aoFecharCriacaoAnuncio={() => navegar(retornoModal, { replace: true, state: null })}
        aoSalvarCriacaoAnuncio={() => navegar("/painel/anuncios", { replace: true, state: { abaAnunciosInicial: abaAnunciosNavegacao ?? (anuncioId ? "ATIVO" : "RASCUNHO") } })}
        aoAbrirTela={(tela) => navegar(rotasPainel[tela])}
        aoSair={aoSair}
        aoDesativarConta={aoConcluirDesativacao}
        aoVoltarHome={() => navegar(telaInicial === "perfil" ? "/painel" : "/")}
        aoAtualizarPerfil={(perfil) => {
          definirUsuarioAutenticado((anterior) => {
            if (!anterior) return anterior;
            const atualizado = { ...anterior, nomeCompleto: perfil.nomeCompleto };
            salvarSessao(atualizado);
            return atualizado;
          });
          definirCodigoAvatar(perfil.codigoAvatar);
        }}
      />
    );
  };

  return (
    <Routes>
      <Route path="/" element={paginaInicial} />
      {categoriasNacionais.map((categoria) => <Route key={categoria.rota} path={categoria.rota} element={<CategoriaNacional key={categoria.rota} {...categoria} />} />)}
      <Route path="/cidade/:categoria" element={<CategoriasPorCidade />} />
      <Route path="/entrar" element={usuarioAutenticado ? <Navigate to={usuarioAutenticado.administrador ? "/admin" : "/painel"} replace /> : <>{paginaInicial}<LoginUsuario aoFechar={() => navegar("/")} aoCriarConta={() => navegar("/cadastro")} aoAutenticar={aoAutenticar} /></>} />
      <Route path="/cadastro" element={usuarioAutenticado ? <Navigate to={usuarioAutenticado.administrador ? "/admin" : "/painel"} replace /> : <>{paginaInicial}<CadastroUsuario aoFechar={() => navegar("/")} aoEntrar={() => navegar("/entrar")} /></>} />
      <Route path="/painel" element={paginaPainel("painel")} />
      <Route path="/painel/perfil" element={paginaPainel("perfil")} />
      <Route path="/painel/anuncios/novo" element={paginaPainel("painel", true)} />
      <Route path="/painel/anuncios/:anuncioId/editar" element={<RotaEditarAnuncio renderizar={(id) => paginaPainel("anuncios", true, id)} />} />
      <Route path="/painel/anuncios" element={paginaPainel("anuncios")} />
      <Route path="/painel/role" element={paginaPainel("eventos")} />
      <Route path="/painel/mais-aplaudidos" element={paginaPainel("aplaudidos")} />
      <Route path="/painel/convidar" element={paginaPainel("convidar")} />
      <Route path="/painel/mensagens" element={paginaPainel("mensagens")} />
      <Route path="/painel/favoritos" element={paginaPainel("favoritos")} />
      <Route path="/painel/meus-fas" element={paginaPainel("fas")} />
      <Route path="/painel/sou-fa" element={paginaPainel("soufa")} />
      <Route path="/painel/repertorio" element={paginaPainel("repertorio")} />
      <Route path="/painel/configuracoes" element={paginaPainel("configuracoes")} />
      <Route path="/admin" element={!usuarioAutenticado ? <Navigate to="/entrar" replace state={{ from: localizacao.pathname }} /> : usuarioAutenticado.administrador ? <AdminDashboard token={usuarioAutenticado.token} aoSair={aoSair} /> : <Navigate to="/painel" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function RotaEditarAnuncio({ renderizar }: { renderizar: (id: string | undefined) => ReactNode }) {
  const { anuncioId } = useParams();
  return renderizar(anuncioId);
}

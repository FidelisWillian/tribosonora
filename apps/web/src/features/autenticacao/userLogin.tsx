import { useState, type FormEvent } from "react";
import { CartaoAutenticacao } from "./authenticationCard";
import { Botao, Campo, PopupNotificacao } from "../../shared/design-system";
import { autenticarUsuario, ErroAutenticacao, reativarConta, type UsuarioAutenticado } from "./userLoginService";
import "./userLogin.css";

type PropriedadesLogin = {
  aoFechar: () => void;
  aoCriarConta: () => void;
  aoAutenticar: (usuario: UsuarioAutenticado) => void;
};

export function LoginUsuario({ aoFechar, aoCriarConta, aoAutenticar }: PropriedadesLogin) {
  const [avisoLogin, definirAvisoLogin] = useState("");
  const [enviando, definirEnviando] = useState(false);
  const [contaDesativada, definirContaDesativada] = useState(false);
  const [reativando, definirReativando] = useState(false);
  const [credenciais, definirCredenciais] = useState<{ email: string; senha: string } | null>(null);

  async function continuarLogin(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    const email = String(dados.get("email") ?? "").trim();
    const senha = String(dados.get("senha") ?? "");
    definirCredenciais({ email, senha });
    definirAvisoLogin("");
    definirContaDesativada(false);
    definirEnviando(true);
    try {
      const usuario = await autenticarUsuario(email, senha);
      aoAutenticar(usuario);
    } catch (erro) {
      definirAvisoLogin(erro instanceof Error ? erro.message : "Não foi possível comunicar com o servidor da Tribo Sonora.");
      definirContaDesativada(erro instanceof ErroAutenticacao && erro.codigoErro === "CONTA_DESATIVADA");
    } finally {
      definirEnviando(false);
    }
  }

  async function reativar() {
    if (!credenciais || reativando) return;
    definirReativando(true);
    try {
      const usuario = await reativarConta(credenciais.email, credenciais.senha);
      aoAutenticar(usuario);
    } catch (erro) {
      definirAvisoLogin(erro instanceof Error ? erro.message : "Não foi possível reativar sua conta.");
    } finally {
      definirReativando(false);
    }
  }

  function fecharAviso() {
    definirAvisoLogin("");
    definirContaDesativada(false);
  }

  return (
    <CartaoAutenticacao classe="cartao-login" tituloId="titulo-login" aoFechar={aoFechar}>
      <div className="modo-entrar">
        <h2 id="titulo-login">Entre na sua conta</h2>
        <p className="texto-login">Informe seu e-mail e senha para acessar o painel e gerenciar seus anúncios.</p>
        <form className="formulario-login" onSubmit={continuarLogin}>
          <Campo htmlFor="email-acesso" rotulo="E-mail">
            <input className="ui-controle" id="email-acesso" name="email" type="email" autoComplete="email" placeholder="voce@exemplo.com" required />
          </Campo>
          <Campo htmlFor="senha-acesso" rotulo="Senha">
            <input className="ui-controle" id="senha-acesso" name="senha" type="password" autoComplete="current-password" placeholder="Digite sua senha" minLength={8} required />
          </Campo>
          <Botao variante="primario" className="botao-criar-conta" type="submit" disabled={enviando}>
            {enviando ? "Verificando..." : "Entrar"}
          </Botao>
        </form>
        {avisoLogin && <PopupNotificacao
          variante="erro"
          titulo="Não foi possível entrar"
          mensagem={avisoLogin}
          aoFechar={fecharAviso}
          textoBotao={contaDesativada ? "Reativar conta" : undefined}
          aoAcao={contaDesativada ? reativar : undefined}
          carregando={reativando}
        />}
        <div className="linha-alternar-acesso">
          Ainda não tem conta?{" "}
          <button className="botao-link" type="button" onClick={aoCriarConta}>Criar conta</button>
        </div>
      </div>
    </CartaoAutenticacao>
  );
}

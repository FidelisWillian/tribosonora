import { useEffect, useState, type FormEvent } from "react";
import { CartaoAutenticacao } from "../autenticacao/authenticationCard";
import { avataresMusicais } from "../../shared/catalogs/musicalAvatars";
import { cadastrarUsuario, listarCidadesCadastradas, listarCidadesDoIbge, listarEstadosDisponiveis, type CidadeDisponivel, type EstadoDisponivel } from "./userRegistrationService";
import { Botao, Campo, PopupNotificacao, type VariantePopupNotificacao } from "../../shared/design-system";
import "./userRegistration.css";

type PropriedadesCadastro = { aoFechar: () => void; aoEntrar: () => void };
type NotificacaoCadastro = { variante: VariantePopupNotificacao; titulo: string; mensagem: string };

export function CadastroUsuario({ aoFechar, aoEntrar }: PropriedadesCadastro) {
  const [avatarEscolhido, definirAvatarEscolhido] = useState("onda-sonora");
  const [estadosDisponiveis, definirEstadosDisponiveis] = useState<EstadoDisponivel[]>([]);
  const [cidadesDisponiveis, definirCidadesDisponiveis] = useState<CidadeDisponivel[]>([]);
  const [cidadesIbge, definirCidadesIbge] = useState<CidadeDisponivel[]>([]);
  const [carregandoCidades, definirCarregandoCidades] = useState(false);
  const [carregandoCidadesIbge, definirCarregandoCidadesIbge] = useState(false);
  const [enviandoCadastro, definirEnviandoCadastro] = useState(false);
  const [localizacaoAberta, definirLocalizacaoAberta] = useState(false);
  const [cidadeAlternativaAberta, definirCidadeAlternativaAberta] = useState(false);
  const [cidadeAlternativa, definirCidadeAlternativa] = useState("");
  const [cidadeIncluidaIbge, definirCidadeIncluidaIbge] = useState<CidadeDisponivel | null>(null);
  const [estadoEscolhido, definirEstadoEscolhido] = useState("");
  const [cidadeEscolhida, definirCidadeEscolhida] = useState("");
  const [avisoLocalizacao, definirAvisoLocalizacao] = useState("");
  const [codigoConvite, definirCodigoConvite] = useState(() => new URLSearchParams(window.location.search).get("convite")?.trim().toLocaleUpperCase("pt-BR").slice(0, 6) ?? "");
  const [notificacao, definirNotificacao] = useState<NotificacaoCadastro | null>(null);

  useEffect(() => {
    listarEstadosDisponiveis()
      .then(definirEstadosDisponiveis)
      .catch((erro: Error) => definirAvisoLocalizacao(erro.message));
  }, []);

  useEffect(() => {
    const controle = new AbortController();
    definirCidadesDisponiveis([]);
    definirCidadeEscolhida("");
    if (!estadoEscolhido) {
      definirCarregandoCidades(false);
      return () => controle.abort();
    }

    definirCarregandoCidades(true);
    definirAvisoLocalizacao("");
    listarCidadesCadastradas(estadoEscolhido, controle.signal)
      .then(definirCidadesDisponiveis)
      .catch((erro: Error) => {
        if (erro.name !== "AbortError") definirAvisoLocalizacao(erro.message);
      })
      .finally(() => {
        if (!controle.signal.aborted) definirCarregandoCidades(false);
      });

    return () => controle.abort();
  }, [estadoEscolhido]);

  useEffect(() => {
    const controle = new AbortController();
    definirCidadesIbge([]);
    if (!estadoEscolhido || !cidadeAlternativaAberta) {
      definirCarregandoCidadesIbge(false);
      return () => controle.abort();
    }

    definirCarregandoCidadesIbge(true);
    listarCidadesDoIbge(estadoEscolhido, controle.signal)
      .then(definirCidadesIbge)
      .catch((erro: Error) => {
        if (erro.name !== "AbortError") definirAvisoLocalizacao(erro.message);
      })
      .finally(() => {
        if (!controle.signal.aborted) definirCarregandoCidadesIbge(false);
      });

    return () => controle.abort();
  }, [estadoEscolhido, cidadeAlternativaAberta]);

  function selecionarEstado(valor: string) {
    definirEstadoEscolhido(valor);
    definirCidadeEscolhida("");
    definirCidadeAlternativa("");
    definirCidadeIncluidaIbge(null);
    definirAvisoLocalizacao("");
  }

  function incluirCidade() {
    const cidade = cidadesIbge.find((item) => item.codigoIbge === cidadeAlternativa);
    if (!cidade) {
      definirAvisoLocalizacao("Selecione uma cidade da lista do IBGE para este estado.");
      return;
    }
    definirAvisoLocalizacao("");
    definirCidadeIncluidaIbge(cidade);
    definirCidadeEscolhida(cidade.codigoIbge);
  }

  async function enviarCadastro(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    const dados = new FormData(formulario);
    if (dados.get("senha") !== dados.get("confirmarSenha")) {
      definirAvisoLocalizacao("A senha e a confirmação precisam ser iguais.");
      return;
    }
    if (!estadoEscolhido || !cidadeEscolhida) {
      definirLocalizacaoAberta(true);
      definirAvisoLocalizacao("Selecione o estado e a cidade para concluir o cadastro.");
      return;
    }

    definirEnviandoCadastro(true);
    definirAvisoLocalizacao("");
    definirNotificacao(null);
    try {
      const retorno = await cadastrarUsuario({
        nomeCompleto: String(dados.get("nomeCompleto") ?? ""),
        nomeUsuario: String(dados.get("nomeUsuario") ?? ""),
        email: String(dados.get("email") ?? ""),
        telefone: String(dados.get("telefone") ?? ""),
        senha: String(dados.get("senha") ?? ""),
        confirmarSenha: String(dados.get("confirmarSenha") ?? ""),
        siglaUf: estadoEscolhido,
        codigoIbgeCidade: cidadeEscolhida,
        codigoAvatar: avatarEscolhido,
        codigoConvite: codigoConvite.trim() || undefined
      });
      definirNotificacao({ variante: "sucesso", titulo: "Cadastro realizado", mensagem: retorno.mensagem ?? "Cadastro criado com sucesso." });
      formulario.reset();
      selecionarEstado("");
      definirCidadeAlternativaAberta(false);
      definirCidadeIncluidaIbge(null);
    } catch (erro) {
      definirNotificacao({ variante: "erro", titulo: "Não foi possível criar a conta", mensagem: erro instanceof Error ? erro.message : "Erro ao comunicar com o servidor da Tribo Sonora." });
    } finally {
      definirEnviandoCadastro(false);
    }
  }

  return (
    <CartaoAutenticacao classe="cartao-cadastro" tituloId="titulo-cadastro" aoFechar={aoFechar}>
      <>
        <h2 id="titulo-cadastro">Criar sua conta</h2>
        <p className="texto-introdutorio">Cadastre seus dados e informe sua cidade para fazer parte da Tribo Sonora.</p>
        <form onSubmit={enviarCadastro}>
          <div className="campos-cadastro">
            <Campo className="campo-cadastro" htmlFor="nome-completo" rotulo="Nome completo">
              <input className="ui-controle" id="nome-completo" name="nomeCompleto" autoComplete="name" placeholder="Seu nome completo" required />
            </Campo>
            <Campo className="campo-cadastro" htmlFor="nome-usuario" rotulo="Nome de usuário">
              <input className="ui-controle" id="nome-usuario" name="nomeUsuario" autoComplete="username" placeholder="Como aparecerá no portal" required />
            </Campo>
            <Campo className="campo-cadastro" htmlFor="email" rotulo="E-mail">
              <input className="ui-controle" id="email" name="email" autoComplete="email" type="email" placeholder="voce@exemplo.com" required />
            </Campo>
            <Campo className="campo-cadastro" htmlFor="telefone" rotulo={<>Telefone <span>(opcional)</span></>}>
              <input className="ui-controle" id="telefone" name="telefone" autoComplete="tel" type="tel" placeholder="(00) 00000-0000" />
            </Campo>

            <section className="secao-avatar" aria-labelledby="rotulo-avatar">
              <div className="cabecalho-avatar">
                <label id="rotulo-avatar">Escolha seu avatar</label>
                <p>Esse símbolo aparecerá nos seus anúncios quando você não enviar uma imagem própria.</p>
              </div>
              <div className="grade-avatares" role="group" aria-label="Opções de avatar musical">
                {avataresMusicais.map((avatar) => {
                  const selecionado = avatarEscolhido === avatar.codigo;
                  return (
                    <button
                      className="opcao-avatar"
                      type="button"
                      key={avatar.codigo}
                      aria-pressed={selecionado}
                      aria-label={"Escolher avatar: " + avatar.nome}
                      onClick={() => definirAvatarEscolhido(avatar.codigo)}
                    >
                      <img src={"/imagens/avatares/" + avatar.arquivo} alt="" />
                      <span>{avatar.nome}</span>
                      <span className="marca-selecao" aria-hidden="true">✓</span>
                    </button>
                  );
                })}
              </div>
              <input type="hidden" name="avatar" value={avatarEscolhido} />
            </section>

            <section className="secao-localizacao">
              <button
                className="botao-detalhes-cidade"
                type="button"
                aria-expanded={localizacaoAberta}
                aria-controls="painel-cidade"
                onClick={() => definirLocalizacaoAberta(!localizacaoAberta)}
              >
                Escolha sua cidade
              </button>
              {localizacaoAberta && (
                <div className="painel-cidade" id="painel-cidade">
                  <Campo className="campo-localizacao" htmlFor="estado" rotulo="Estado">
                    <select className="ui-controle" id="estado" value={estadoEscolhido} onChange={(evento) => selecionarEstado(evento.target.value)}>
                      <option value="">Selecione um estado</option>
                      {estadosDisponiveis.map((estado) => <option key={estado.siglaUf} value={estado.siglaUf}>{estado.nomeUf}</option>)}
                    </select>
                  </Campo>
                  <Campo className="campo-localizacao" htmlFor="cidade" rotulo="Cidade">
                    <select
                      className="ui-controle"
                      id="cidade"
                      value={cidadeEscolhida}
                      disabled={!estadoEscolhido || carregandoCidades}
                      onChange={(evento) => {
                        definirCidadeEscolhida(evento.target.value);
                        definirCidadeAlternativa("");
                        definirCidadeIncluidaIbge(null);
                      }}
                    >
                      <option value="">{!estadoEscolhido ? "Selecione primeiro um estado" : carregandoCidades ? "Carregando cidades cadastradas..." : "Selecione uma cidade"}</option>
                      {cidadesDisponiveis.map((cidade) => <option key={cidade.codigoIbge} value={cidade.codigoIbge}>{cidade.nomeCidade}</option>)}
                      {cidadeIncluidaIbge && !cidadesDisponiveis.some((cidade) => cidade.codigoIbge === cidadeIncluidaIbge.codigoIbge) && (
                        <option value={cidadeIncluidaIbge.codigoIbge}>{cidadeIncluidaIbge.nomeCidade}</option>
                      )}
                    </select>
                  </Campo>
                  <button
                    className="botao-detalhes-cidade botao-incluir-cidade"
                    type="button"
                    aria-expanded={cidadeAlternativaAberta}
                    aria-controls="painel-cidade-alternativa"
                    onClick={() => definirCidadeAlternativaAberta(!cidadeAlternativaAberta)}
                  >
                    Sua cidade não está listada? Incluir cidade
                  </button>
                  {cidadeAlternativaAberta && (
                    <div className="painel-cidade-alternativa" id="painel-cidade-alternativa">
                    <Campo className="campo-localizacao" htmlFor="nome-cidade-alternativa" rotulo="Nome da cidade">
                        <select
                          className="ui-controle"
                          id="nome-cidade-alternativa"
                          value={cidadeAlternativa}
                          disabled={!estadoEscolhido || carregandoCidadesIbge}
                          onChange={(evento) => {
                            definirCidadeAlternativa(evento.target.value);
                            definirCidadeEscolhida("");
                            definirCidadeIncluidaIbge(null);
                          }}
                        >
                          <option value="">{!estadoEscolhido ? "Selecione um estado primeiro" : carregandoCidadesIbge ? "Carregando cidades do IBGE..." : "Selecione uma cidade"}</option>
                          {cidadesIbge.map((cidade) => <option key={cidade.codigoIbge} value={cidade.codigoIbge}>{cidade.nomeCidade}</option>)}
                        </select>
                    </Campo>
                      <button className="botao-incluir" type="button" onClick={incluirCidade} disabled={!estadoEscolhido || carregandoCidadesIbge || !cidadeAlternativa}>
                        {carregandoCidadesIbge ? "Buscando cidades..." : "Incluir cidade"}
                      </button>
                      <p className="ajuda-cidade">{carregandoCidadesIbge ? "Buscando os municípios deste estado no IBGE." : cidadeEscolhida && !cidadesDisponiveis.some((cidade) => cidade.codigoIbge === cidadeEscolhida) ? "Cidade confirmada pelo IBGE. Ela será incluída na Tribo Sonora ao concluir o cadastro." : "A cidade será adicionada à base da Tribo Sonora quando o cadastro for concluído."}</p>
                    </div>
                  )}
                </div>
              )}
              {avisoLocalizacao && <p className="aviso-cadastro" role="status" aria-live="polite">{avisoLocalizacao}</p>}
            </section>

            <Campo className="campo-cadastro" htmlFor="senha" rotulo="Senha">
              <input className="ui-controle" id="senha" name="senha" autoComplete="new-password" type="password" placeholder="Crie uma senha" minLength={8} required />
            </Campo>
            <Campo className="campo-cadastro" htmlFor="confirmar-senha" rotulo="Confirmar senha">
              <input className="ui-controle" id="confirmar-senha" name="confirmarSenha" autoComplete="new-password" type="password" placeholder="Repita a senha" minLength={8} required />
            </Campo>
            <Campo className="campo-cadastro campo-cadastro-largura-total" htmlFor="codigo-convite" rotulo={<>Código de convite <span>(opcional)</span></>}>
              <input
                className="ui-controle"
                id="codigo-convite"
                name="codigoConvite"
                autoComplete="off"
                maxLength={6}
                placeholder="Ex.: KWF234"
                value={codigoConvite}
                onChange={(evento) => definirCodigoConvite(evento.target.value.toLocaleUpperCase("pt-BR"))}
              />
            </Campo>
          </div>
          <Botao variante="primario" className="botao-criar-conta" type="submit" disabled={enviandoCadastro}>{enviandoCadastro ? "Criando conta..." : "Criar conta"}</Botao>
        </form>

        <div className="linha-alternar-acesso">
          Já tem conta?{" "}
          <button className="botao-link" type="button" onClick={aoEntrar}>Entrar</button>
        </div>
        {notificacao && <PopupNotificacao variante={notificacao.variante} titulo={notificacao.titulo} mensagem={notificacao.mensagem} textoBotao={notificacao.variante === "sucesso" ? "Ir para o login" : "Fechar"} aoFechar={() => definirNotificacao(null)} aoAcao={notificacao.variante === "sucesso" ? () => { definirNotificacao(null); aoEntrar(); } : undefined} />}
      </>
    </CartaoAutenticacao>
  );
}


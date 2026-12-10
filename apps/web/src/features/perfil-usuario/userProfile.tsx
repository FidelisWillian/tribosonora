import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import type { UsuarioAutenticado } from "../autenticacao/userLoginService";
import { avataresMusicais } from "../../shared/catalogs/musicalAvatars";
import { Botao, Campo, PopupConfirmacao, PopupNotificacao, type VariantePopupNotificacao } from "../../shared/design-system";
import { type CidadePerfil, type DadosPerfilUsuario, type DadosSalvarPerfil, type EstadoPerfil, desativarContaUsuario, obterPerfilUsuario, salvarPerfilUsuario, validarCidadePerfil } from "./userProfileService";
import "./userProfile.css";

type PropriedadesPerfil = { usuario: UsuarioAutenticado; aoCancelar: () => void; aoSalvar: (perfil: DadosPerfilUsuario) => void; aoDesativarConta: () => void };
type NotificacaoPerfil = { variante: VariantePopupNotificacao; titulo: string; mensagem: string };

const estilos = ["MPB", "Pop", "Rock", "Sertanejo", "Samba/Pagode", "Forró", "Blues", "Eletrônica", "Gospel", "Reggae", "Jazz", "Outro"];
const perfilVazio = (usuario: UsuarioAutenticado): DadosPerfilUsuario => ({
  idUsuario: usuario.idUsuario, nomeCompleto: usuario.nomeCompleto, nomeUsuario: usuario.nomeUsuario,
  email: "", telefone: "", siglaUf: "", codigoIbgeCidade: "", nomeCidade: "", codigoAvatar: "onda-sonora",
  apresentacaoPublica: "", estilosMusicais: []
});

export function PerfilUsuario({ usuario, aoCancelar, aoSalvar, aoDesativarConta }: PropriedadesPerfil) {
  const [perfil, definirPerfil] = useState<DadosPerfilUsuario>(() => perfilVazio(usuario));
  const [estados, definirEstados] = useState<EstadoPerfil[]>([]);
  const [cidades, definirCidades] = useState<CidadePerfil[]>([]);
  const [cidadesIbge, definirCidadesIbge] = useState<CidadePerfil[]>([]);
  const [carregandoCidadesIbge, definirCarregandoCidadesIbge] = useState(false);
  const [carregando, definirCarregando] = useState(true);
  const [salvando, definirSalvando] = useState(false);
  const [localizacaoAberta, definirLocalizacaoAberta] = useState(false);
  const [incluirCidadeAberta, definirIncluirCidadeAberta] = useState(false);
  const [nomeCidadeNova, definirNomeCidadeNova] = useState("");
  const [incluindoCidade, definirIncluindoCidade] = useState(false);
  const [confirmacaoDesativacaoAberta, definirConfirmacaoDesativacaoAberta] = useState(false);
  const [desativandoConta, definirDesativandoConta] = useState(false);
  const [sugestoesCidadesAbertas, definirSugestoesCidadesAbertas] = useState(false);
  const cidadeNovaRef = useRef<HTMLDivElement>(null);
  const [senhaAtual, definirSenhaAtual] = useState("");
  const [novaSenha, definirNovaSenha] = useState("");
  const [confirmarSenha, definirConfirmarSenha] = useState("");
  const [estilosAbertos, definirEstilosAbertos] = useState(false);
  const [aviso, definirAviso] = useState("");
  const [erro, definirErro] = useState("");
  const [notificacao, definirNotificacao] = useState<NotificacaoPerfil | null>(null);

  useEffect(() => {
    let ativo = true;
    Promise.all([
      obterPerfilUsuario(usuario.idUsuario, usuario.token),
      fetch("/api/cadastro/ufs").then(async (resposta) => {
        if (!resposta.ok) throw new Error("Não foi possível carregar os estados.");
        return resposta.json() as Promise<EstadoPerfil[]>;
      })
    ]).then(([dados, listaEstados]) => {
      if (!ativo) return;
      definirPerfil(dados);
      definirEstados(listaEstados);
    }).catch((falha: Error) => {
      if (ativo) definirErro(falha.message);
    }).finally(() => {
      if (ativo) definirCarregando(false);
    });
    return () => { ativo = false; };
  }, [usuario.idUsuario, usuario.token]);

  useEffect(() => {
    let ativo = true;
    if (!perfil.siglaUf) {
      definirCidades([]);
      return () => { ativo = false; };
    }
    fetch(`/api/cadastro/ufs/${perfil.siglaUf}/cidades`)
      .then(async (resposta) => {
        if (!resposta.ok) throw new Error("Não foi possível carregar as cidades cadastradas.");
        return resposta.json() as Promise<CidadePerfil[]>;
      }).then((lista) => { if (ativo) definirCidades(lista); })
      .catch((falha: Error) => { if (ativo) definirErro(falha.message); });
    return () => { ativo = false; };
  }, [perfil.siglaUf]);

  useEffect(() => {
    const controle = new AbortController();
    if (!localizacaoAberta || !incluirCidadeAberta || !perfil.siglaUf) {
      definirCarregandoCidadesIbge(false);
      return () => controle.abort();
    }
    definirCarregandoCidadesIbge(true);
    fetch(`/api/cadastro/ufs/${perfil.siglaUf}/cidades/ibge`, { signal: controle.signal })
      .then(async (resposta) => {
        if (!resposta.ok) throw new Error("Não foi possível carregar as cidades do IBGE.");
        return resposta.json() as Promise<CidadePerfil[]>;
      })
      .then(definirCidadesIbge)
      .catch((falha: Error) => { if (falha.name !== "AbortError") definirErro(falha.message); })
      .finally(() => { if (!controle.signal.aborted) definirCarregandoCidadesIbge(false); });
    return () => controle.abort();
  }, [localizacaoAberta, incluirCidadeAberta, perfil.siglaUf]);
  const estilosOrdenados = useMemo(() => estilos, []);
  const cidadesSugeridas = useMemo(() => {
    const normalizar = (valor: string) => valor.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
    const filtro = normalizar(nomeCidadeNova.trim());
    return cidadesIbge.filter((cidade) => !filtro || normalizar(cidade.nomeCidade).includes(filtro)).slice(0, 12);
  }, [cidadesIbge, nomeCidadeNova]);

  useEffect(() => {
    if (!sugestoesCidadesAbertas) return;
    const fecharAoClicarFora = (evento: PointerEvent) => {
      if (evento.target instanceof Node && !cidadeNovaRef.current?.contains(evento.target)) definirSugestoesCidadesAbertas(false);
    };
    const fecharComEscape = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") definirSugestoesCidadesAbertas(false);
    };
    document.addEventListener("pointerdown", fecharAoClicarFora);
    document.addEventListener("keydown", fecharComEscape);
    return () => {
      document.removeEventListener("pointerdown", fecharAoClicarFora);
      document.removeEventListener("keydown", fecharComEscape);
    };
  }, [sugestoesCidadesAbertas]);

  function atualizar(campo: keyof DadosPerfilUsuario, valor: string) {
    definirPerfil((anterior) => ({ ...anterior, [campo]: valor }));
  }

  function abrirInclusaoCidade() {
    definirLocalizacaoAberta(true);
    definirIncluirCidadeAberta((aberta) => !aberta);
  }

  async function incluirCidade() {
    if (!perfil.siglaUf) {
      definirErro("Selecione um estado antes de incluir a cidade.");
      return;
    }
    if (!nomeCidadeNova.trim()) {
      definirErro("Digite o nome da cidade que deseja incluir.");
      return;
    }
    definirErro("");
    definirAviso("");
    definirIncluindoCidade(true);
    try {
      const resultado = await validarCidadePerfil(usuario.idUsuario, usuario.token, perfil.siglaUf, nomeCidadeNova.trim());
      const cidade = { codigoIbge: resultado.codigoIbge, nomeCidade: resultado.nomeCidade };
      definirPerfil((anterior) => ({ ...anterior, codigoIbgeCidade: cidade.codigoIbge, nomeCidade: cidade.nomeCidade }));
      definirCidades((anteriores) => anteriores.some((item) => item.codigoIbge === cidade.codigoIbge)
        ? anteriores
        : [...anteriores, cidade].sort((a, b) => a.nomeCidade.localeCompare(b.nomeCidade, "pt-BR")));
      definirNomeCidadeNova("");
      definirSugestoesCidadesAbertas(false);
      definirAviso(resultado.jaExistia
        ? `${cidade.nomeCidade} já existe na base e foi selecionada. Salve as alterações para vinculá-la ao perfil.`
        : `${cidade.nomeCidade} foi validada e selecionada. Ela será cadastrada ao salvar as alterações.`);
    } catch (falha) {
      definirErro(falha instanceof Error ? falha.message : "Não foi possível validar e incluir a cidade.");
    } finally {
      definirIncluindoCidade(false);
    }
  }
  function alternarEstilo(estilo: string) {
    definirPerfil((anterior) => {
      const todosMarcados = anterior.estilosMusicais.length === estilos.length;
      const selecionados = estilo === "Todos"
        ? (todosMarcados ? [] : [...estilos])
        : anterior.estilosMusicais.includes(estilo)
          ? anterior.estilosMusicais.filter((item) => item !== estilo)
          : [...anterior.estilosMusicais, estilo];
      return { ...anterior, estilosMusicais: selecionados };
    });
  }

  async function confirmarDesativacao() {
    definirDesativandoConta(true);
    try {
      await desativarContaUsuario(usuario.idUsuario, usuario.token);
      definirConfirmacaoDesativacaoAberta(false);
      aoDesativarConta();
    } catch (falha) {
      definirConfirmacaoDesativacaoAberta(false);
      definirNotificacao({ variante: "erro", titulo: "Não foi possível desativar a conta", mensagem: falha instanceof Error ? falha.message : "Tente novamente em instantes." });
    } finally {
      definirDesativandoConta(false);
    }
  }

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    definirErro("");
    definirAviso("");
    definirNotificacao(null);
    if (novaSenha && novaSenha !== confirmarSenha) {
      definirNotificacao({ variante: "erro", titulo: "Não foi possível salvar o perfil", mensagem: "A nova senha e a confirmação precisam ser iguais." });
      return;
    }
    if ((novaSenha || confirmarSenha) && !senhaAtual) {
      definirNotificacao({ variante: "erro", titulo: "Não foi possível salvar o perfil", mensagem: "Informe sua senha atual para criar uma nova senha." });
      return;
    }
    definirSalvando(true);
    const dados: DadosSalvarPerfil = {
      nomeCompleto: perfil.nomeCompleto,
      email: perfil.email,
      telefone: perfil.telefone,
      siglaUf: perfil.siglaUf,
      codigoIbgeCidade: perfil.codigoIbgeCidade,
      codigoAvatar: perfil.codigoAvatar,
      apresentacaoPublica: perfil.apresentacaoPublica,
      estilosMusicais: perfil.estilosMusicais,
      ...(senhaAtual ? { senhaAtual } : {}),
      ...(novaSenha ? { novaSenha, confirmarSenha } : {})
    };
    try {
      const atualizado = await salvarPerfilUsuario(usuario.idUsuario, usuario.token, dados);
      definirPerfil(atualizado);
      definirSenhaAtual("");
      definirNovaSenha("");
      definirConfirmarSenha("");
      definirNotificacao({ variante: "sucesso", titulo: "Perfil atualizado", mensagem: "As alterações do seu perfil foram salvas com sucesso." });
      aoSalvar(atualizado);
    } catch (falha) {
      definirNotificacao({ variante: "erro", titulo: "Não foi possível salvar o perfil", mensagem: falha instanceof Error ? falha.message : "Não foi possível salvar as alterações. Tente novamente." });
    } finally {
      definirSalvando(false);
    }
  }

  return (
    <section className="painel-pagina perfil-usuario-pagina" aria-label="Meu perfil">
      <div className="perfil-pagina-cabecalho"><div><h1>Meu perfil</h1><p>Atualize seus dados pessoais e as informações do seu perfil.</p></div></div>
      {carregando ? <p className="perfil-carregando" role="status">Carregando seus dados...</p> : erro && !perfil.email ? <p className="perfil-mensagem erro" role="alert">{erro}</p> : (
        <form className="perfil-formulario" autoComplete="new-password" onSubmit={salvar}>
          <section className="perfil-secao">
            <h2>Dados da conta</h2><p>Informações usadas para identificar você na Tribo Sonora.</p>
            <div className="perfil-grade-campos">
              <Campo className="perfil-campo" htmlFor="perfil-nome" rotulo="Nome completo"><input className="ui-controle" id="perfil-nome" value={perfil.nomeCompleto} onChange={(evento) => atualizar("nomeCompleto", evento.target.value)} autoComplete="name" required maxLength={150}/></Campo>
              <Campo className="perfil-campo" htmlFor="perfil-usuario" rotulo="Nome de usuário"><input className="ui-controle" id="perfil-usuario" value={perfil.nomeUsuario} readOnly aria-readonly="true" autoComplete="username"/><span className="perfil-nota">Esse nome identifica sua conta no portal.</span></Campo>
              <Campo className="perfil-campo" htmlFor="perfil-email" rotulo="E-mail"><input className="ui-controle" id="perfil-email" type="email" value={perfil.email} onChange={(evento) => atualizar("email", evento.target.value)} autoComplete="email" required maxLength={254}/></Campo>
              <Campo className="perfil-campo" htmlFor="perfil-telefone" rotulo="Telefone"><input className="ui-controle" id="perfil-telefone" type="tel" value={perfil.telefone ?? ""} onChange={(evento) => atualizar("telefone", evento.target.value)} autoComplete="tel" maxLength={25}/></Campo>

              <div className="perfil-campo perfil-campo-largo perfil-campo-cidade">
                <button className="perfil-detalhes-cidade" type="button" aria-expanded={localizacaoAberta} aria-controls="perfil-painel-cidade" onClick={() => { definirLocalizacaoAberta((aberta) => !aberta); definirIncluirCidadeAberta(false); }}><span aria-hidden="true">{localizacaoAberta ? "⌄" : "›"}</span> Escolha sua cidade</button>
                {localizacaoAberta && <div className="perfil-painel-cidade" id="perfil-painel-cidade">
                  <Campo className="perfil-campo" htmlFor="perfil-estado" rotulo="Estado"><select className="ui-controle" id="perfil-estado" value={perfil.siglaUf} onChange={(evento) => { definirPerfil((anterior) => ({ ...anterior, siglaUf: evento.target.value, codigoIbgeCidade: "", nomeCidade: "" })); definirCidadesIbge([]); definirNomeCidadeNova(""); definirIncluirCidadeAberta(false); }} required><option value="">Selecione um estado</option>{estados.map((estado) => <option key={estado.siglaUf} value={estado.siglaUf}>{estado.nomeUf}</option>)}</select></Campo>
                  <Campo className="perfil-campo" htmlFor="perfil-cidade" rotulo="Cidade"><select className="ui-controle" id="perfil-cidade" value={perfil.codigoIbgeCidade} onChange={(evento) => { const cidade = cidades.find((item) => item.codigoIbge === evento.target.value); definirPerfil((anterior) => ({ ...anterior, codigoIbgeCidade: evento.target.value, nomeCidade: cidade?.nomeCidade ?? "" })); definirNomeCidadeNova(""); }} required disabled={!perfil.siglaUf}><option value="">{perfil.siglaUf ? "Selecione uma cidade" : "Selecione primeiro um estado"}</option>{cidades.map((cidade) => <option key={cidade.codigoIbge} value={cidade.codigoIbge}>{cidade.nomeCidade}</option>)}</select></Campo>
                  <button className="perfil-detalhes-cidade perfil-incluir-cidade-toggle" type="button" aria-expanded={incluirCidadeAberta} aria-controls="perfil-cidade-nova" onClick={abrirInclusaoCidade}><span aria-hidden="true">{incluirCidadeAberta ? "⌄" : "›"}</span> Sua cidade não está listada? Incluir cidade</button>
                  {incluirCidadeAberta && <div className="perfil-cidade-nova" id="perfil-cidade-nova">
                    <div className="perfil-campo">
                      <label htmlFor="perfil-nome-cidade-nova">Nome da cidade</label>
                      <div className="perfil-cidade-autocomplete" ref={cidadeNovaRef}>
                        <input className="ui-controle" id="perfil-nome-cidade-nova" name="musik-busca-cidade" autoComplete="new-password" role="combobox" aria-autocomplete="list" aria-haspopup="listbox" aria-expanded={sugestoesCidadesAbertas} aria-controls="perfil-cidades-ibge" value={nomeCidadeNova} onFocus={() => definirSugestoesCidadesAbertas(true)} onChange={(evento) => { definirNomeCidadeNova(evento.target.value); definirSugestoesCidadesAbertas(true); }} onKeyDown={(evento) => { if (evento.key === "Escape") definirSugestoesCidadesAbertas(false); if (evento.key === "Enter") { evento.preventDefault(); if (sugestoesCidadesAbertas && cidadesSugeridas.length) { definirNomeCidadeNova(cidadesSugeridas[0].nomeCidade); definirSugestoesCidadesAbertas(false); } } }} placeholder="Digite ou selecione uma cidade" disabled={incluindoCidade} maxLength={120}/>
                        {sugestoesCidadesAbertas && <div className="perfil-cidade-sugestoes" id="perfil-cidades-ibge" role="listbox" aria-label="Sugestões de cidades do IBGE">
                          {carregandoCidadesIbge ? <div className="perfil-cidade-sugestao-status" role="status">Carregando cidades do IBGE...</div> : cidadesSugeridas.length ? cidadesSugeridas.map((cidade) => <button className="perfil-cidade-sugestao" key={cidade.codigoIbge} type="button" role="option" aria-selected={nomeCidadeNova === cidade.nomeCidade} onPointerDown={(evento) => evento.preventDefault()} onClick={() => { definirNomeCidadeNova(cidade.nomeCidade); definirSugestoesCidadesAbertas(false); }}>{cidade.nomeCidade}</button>) : <div className="perfil-cidade-sugestao-status">{!perfil.siglaUf ? "Selecione um estado para carregar sugestões." : "Nenhuma sugestão encontrada. Você ainda pode digitar o nome e validar pelo IBGE."}</div>}
                        </div>}
                      </div>
                    </div>
                    <button className="perfil-botao-incluir-cidade" type="button" onClick={incluirCidade} disabled={incluindoCidade}>{incluindoCidade ? "Validando cidade..." : "Incluir cidade"}</button>
                    <p className="perfil-ajuda-cidade">{carregandoCidadesIbge ? "Carregando sugestões do IBGE." : "Digite o nome ou escolha uma sugestão. A cidade será validada no IBGE e cadastrada na tabela somente ao salvar as alterações."}</p>
                  </div>}
                </div>}
              </div>

              <div className="perfil-avatar-secao perfil-campo-largo" aria-labelledby="perfil-avatar-rotulo">
                <div className="perfil-avatar-cabecalho"><label id="perfil-avatar-rotulo">Avatar do perfil</label><p>Escolha o símbolo musical que aparecerá nos seus anúncios quando você não enviar uma imagem própria.</p></div>
                <div className="perfil-grade-avatares" role="group" aria-label="Escolha o avatar do perfil">{avataresMusicais.map((avatar) => <button className="perfil-opcao-avatar" key={avatar.codigo} type="button" aria-pressed={perfil.codigoAvatar === avatar.codigo} onClick={() => atualizar("codigoAvatar", avatar.codigo)}><img src={`/imagens/avatares/${avatar.arquivo}`} alt=""/><span>{avatar.nome}</span><span className="perfil-avatar-check" aria-hidden="true">✓</span></button>)}</div>
                <span className="perfil-nota">Você pode trocar seu avatar a qualquer momento.</span>
              </div>

              <Campo className="perfil-campo perfil-campo-largo" htmlFor="perfil-apresentacao" rotulo="Apresentação pública"><textarea className="ui-controle" id="perfil-apresentacao" value={perfil.apresentacaoPublica} onChange={(evento) => atualizar("apresentacaoPublica", evento.target.value)} placeholder="Conte um pouco sobre sua relação com a música." maxLength={1000}/></Campo>
              <div className="perfil-campo perfil-campo-largo perfil-estilos"><label htmlFor="perfil-estilos-botao">Estilos musicais de interesse</label><button className={`perfil-estilos-botao ${perfil.estilosMusicais.length ? "com-valor" : ""}`} id="perfil-estilos-botao" type="button" aria-expanded={estilosAbertos} onClick={() => definirEstilosAbertos((aberto) => !aberto)}><span>{perfil.estilosMusicais.length ? perfil.estilosMusicais.join(", ") : "Selecione os estilos musicais"}</span><span aria-hidden="true">⌄</span></button>{estilosAbertos && <div className="perfil-estilos-opcoes">{["Todos", ...estilosOrdenados].map((estilo) => <label key={estilo}><input type="checkbox" checked={estilo === "Todos" ? perfil.estilosMusicais.length === estilos.length : perfil.estilosMusicais.includes(estilo)} onChange={() => alternarEstilo(estilo)}/>{estilo}</label>)}</div>}<span className="perfil-nota">Você pode selecionar mais de um estilo musical.</span></div>
            </div>
          </section>

          <section className="perfil-secao">
            <h2>Alterar senha</h2><p>Deixe os campos em branco se não quiser trocar sua senha agora.</p>
            <div className="perfil-grade-campos">
              <Campo className="perfil-campo perfil-campo-largo" htmlFor="perfil-senha-atual" rotulo="Senha atual"><input className="ui-controle" id="perfil-senha-atual" type="password" autoComplete="current-password" placeholder="Digite sua senha atual" value={senhaAtual} onChange={(evento) => definirSenhaAtual(evento.target.value)} maxLength={255}/></Campo>
              <Campo className="perfil-campo" htmlFor="perfil-nova-senha" rotulo="Nova senha"><input className="ui-controle" id="perfil-nova-senha" type="password" autoComplete="new-password" placeholder="Digite uma nova senha" value={novaSenha} onChange={(evento) => definirNovaSenha(evento.target.value)} minLength={8} maxLength={255}/></Campo>
              <Campo className="perfil-campo" htmlFor="perfil-confirmar-senha" rotulo="Confirmar nova senha"><input className="ui-controle" id="perfil-confirmar-senha" type="password" autoComplete="new-password" placeholder="Repita a nova senha" value={confirmarSenha} onChange={(evento) => definirConfirmarSenha(evento.target.value)} minLength={8} maxLength={255}/></Campo>
            </div>
          </section>
          <section className="perfil-secao perfil-secao-desativacao" aria-labelledby="perfil-desativar-titulo">
            <h2 id="perfil-desativar-titulo">Desativar conta</h2>
            <p>Você será desconectado e não poderá acessar sua conta enquanto ela estiver desativada. Seus dados não serão apagados.</p>
            <button className="perfil-botao-desativar" type="button" onClick={() => definirConfirmacaoDesativacaoAberta(true)}>Desativar minha conta</button>
          </section>
          {erro && <p className="perfil-mensagem erro" role="alert">{erro}</p>}
          {aviso && <p className="perfil-mensagem sucesso" role="status">{aviso}</p>}
          <div className="perfil-acoes"><Botao variante="primario" className="perfil-salvar" type="submit" disabled={salvando}>{salvando ? "Salvando..." : "Salvar alterações"}</Botao><Botao variante="contorno" className="perfil-cancelar" onClick={aoCancelar} disabled={salvando}>Cancelar</Botao></div>
        </form>
      )}
      {confirmacaoDesativacaoAberta && <PopupConfirmacao titulo="Desativar sua conta?" mensagem="Sua sessão será encerrada e a conta ficará inativa. Seus dados serão mantidos. Deseja continuar?" textoConfirmar="Desativar conta" confirmando={desativandoConta} aoConfirmar={confirmarDesativacao} aoCancelar={() => definirConfirmacaoDesativacaoAberta(false)} />}
      {notificacao && <PopupNotificacao variante={notificacao.variante} titulo={notificacao.titulo} mensagem={notificacao.mensagem} textoBotao={notificacao.variante === "sucesso" ? "Fechar" : "Tentar novamente"} aoFechar={() => definirNotificacao(null)} />}
    </section>
  );
}




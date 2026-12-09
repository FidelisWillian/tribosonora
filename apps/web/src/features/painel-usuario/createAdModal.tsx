import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Botao } from "../../shared/design-system";
import { listarCidadesCadastradas, listarCidadesDoIbge, listarEstadosDisponiveis, type CidadeDisponivel, type EstadoDisponivel } from "../cadastro-usuario/userRegistrationService";
import { atualizarMeuAnuncio, criarRascunhoAnuncio, obterMeuAnuncio, type DadosAnuncioApi } from "./advertisementApiService";
import "./createAdModal.css";

type TipoAnuncio = "service" | "sale" | "community";
type Alcance = "Brasil" | "Cidade";
type Rede = { plataforma: string; endereco: string };
type Propriedades = { token: string; anuncioId?: string; aoFechar: () => void; aoSalvar: () => void };

const areasCurso = ["Bateria", "Guitarra", "Baixo", "Violão", "Teclado e piano", "Canto", "Produção musical", "Gravação, mixagem e masterização", "Teoria musical", "Outros"];
const estilos = ["MPB", "Pop", "Rock", "Sertanejo", "Samba/Pagode", "Forró", "Blues", "Eletrônica", "Gospel", "Reggae", "Jazz", "Outro"];
const instrumentos = ["Bateria", "Baixo", "Guitarra", "Violão", "Teclado e piano", "Instrumentos de sopro", "Instrumentos de percussão", "Outros"];
const papeisMusicais = ["Cantor/Cantora", "Baterista", "Baixista", "Guitarrista", "Violonista", "Tecladista", "Percussionista", "Compositor(a)", "Produtor(a) musical", "Arranjador(a)", "Outro"];
const plataformas = ["WhatsApp", "Instagram", "YouTube", "TikTok", "Facebook", "SoundCloud", "Spotify", "Bandcamp", "X (Twitter)", "Outro"];

function obterCategorias(tipo: TipoAnuncio, alcance: Alcance): string[] {
  if (tipo === "sale") return ["Equipamentos e instrumentos"];
  if (tipo === "community") return alcance === "Brasil"
    ? ["Colaboração musical online", "Músicos, Cantores e Bandas (Autoral/Hobby)"]
    : ["Músicos, Cantores e Bandas (Autoral/Hobby)", "Tô sem banda", "Colaboração musical"];
  return alcance === "Brasil"
    ? ["Cursos online", "Gravação e mixagem remota", "Produção musical remota", "Escola de música online", "Músico de sessão online", "Músicos, Cantores e Bandas (Profissional)"]
    : ["Escola de música", "Estúdios de ensaio", "Luthier e serviços", "Locação de Equipamentos e Instrumentos", "Músicos, Cantores e Bandas (Profissional)", "Produção musical", "Gravação e mixagem", "Músico de sessão", "Bares e casas de show"];
}

const detalhesCategoria: Record<string, string> = {
  "Cursos online": "Divulgue cursos de música para alunos de todo o Brasil. Conte o que será aprendido e como funciona o acesso às aulas.",
  "Escola de música online": "Apresente sua escola, as modalidades de aula e as áreas musicais atendidas.",
  "Escola de música": "Divulgue sua escola e informe as áreas e os horários de atendimento na cidade.",
  "Colaboração musical online": "Encontre músicos para trocar ideias e desenvolver projetos em parceria, mesmo à distância.",
  "Colaboração musical": "Encontre músicos da sua cidade para criar projetos e tocar junto presencialmente.",
  "Tô sem banda": "Encontre músicos da sua cidade para formar uma banda ou participar de novos projetos.",
  "Músicos, Cantores e Bandas (Autoral/Hobby)": "Apresente seu projeto autoral ou de hobby e encontre pessoas da comunidade musical com interesses em comum.",
  "Músicos, Cantores e Bandas (Profissional)": "Divulgue seu trabalho profissional ou encontre músicos, cantores e bandas para contratação.",
  "Equipamentos e instrumentos": "Anuncie instrumentos e equipamentos novos ou usados. A negociação acontece diretamente entre as partes."
};

function MultiSelect({ placeholder, opcoes, selecionados, aoAlterar }: {
  placeholder: string;
  opcoes: string[];
  selecionados: string[];
  aoAlterar: (valores: string[]) => void;
}) {
  return <details className="anuncio-multisselecao">
    <summary>{selecionados.length ? selecionados.join(", ") : placeholder}<span aria-hidden="true">⌄</span></summary>
    <div className="anuncio-multisselecao-opcoes">{opcoes.map((item) => <label key={item}>
      <input type="checkbox" checked={selecionados.includes(item)} onChange={(evento) => aoAlterar(evento.target.checked ? [...selecionados, item] : selecionados.filter((valor) => valor !== item))} />
      <span>{item}</span>
    </label>)}</div>
  </details>;
}

export function CriarAnuncioModal({ token, anuncioId, aoFechar, aoSalvar }: Propriedades) {
  const fecharRef = useRef<HTMLButtonElement>(null);
  const imagemRef = useRef<HTMLInputElement>(null);
  const [tipo, definirTipo] = useState<TipoAnuncio>("service");
  const [alcance, definirAlcance] = useState<Alcance>("Brasil");
  const [categoria, definirCategoria] = useState("Cursos online");
  const [mostrarDetalhes, definirMostrarDetalhes] = useState(false);
  const [areas, definirAreas] = useState<string[]>([]);
  const [estilosSelecionados, definirEstilosSelecionados] = useState<string[]>([]);
  const [instrumentosSelecionados, definirInstrumentosSelecionados] = useState<string[]>([]);
  const [servicosSelecionados, definirServicosSelecionados] = useState<string[]>([]);
  const [cobrancasSelecionadas, definirCobrancasSelecionadas] = useState<string[]>([]);
  const [papeis, definirPapeis] = useState<string[]>([]);
  const [estado, definirEstado] = useState("");
  const [codigoIbgeCidade, definirCodigoIbgeCidade] = useState("");
  const [cidadesIbge, definirCidadesIbge] = useState<CidadeDisponivel[]>([]);
  const [carregandoCidadesIbge, definirCarregandoCidadesIbge] = useState(false);
  const [cidadeManual, definirCidadeManual] = useState("");
  const [localizacaoAberta, definirLocalizacaoAberta] = useState(false);
  const [cidadeAlternativaAberta, definirCidadeAlternativaAberta] = useState(false);
  const [estados, definirEstados] = useState<EstadoDisponivel[]>([]);
  const [cidades, definirCidades] = useState<CidadeDisponivel[]>([]);
  const [carregandoCidades, definirCarregandoCidades] = useState(false);
  const [titulo, definirTitulo] = useState("");
  const [descricao, definirDescricao] = useState("");
  const [modoPreco, definirModoPreco] = useState<"preco" | "combinar">("preco");
  const [preco, definirPreco] = useState("");
  const [condicao, definirCondicao] = useState("Novo");
  const [imagem, definirImagem] = useState("");
  const [redes, definirRedes] = useState<Rede[]>([]);
  const [plataforma, definirPlataforma] = useState("WhatsApp");
  const [enderecoRede, definirEnderecoRede] = useState("");
  const [aceiteContato, definirAceiteContato] = useState(false);
  const [aceiteVenda, definirAceiteVenda] = useState(false);
  const [aviso, definirAviso] = useState("");
  const [salvando, definirSalvando] = useState(false);
  const [carregandoAnuncio, definirCarregandoAnuncio] = useState(Boolean(anuncioId));
  const [classificacaoBuscaBanda, definirClassificacaoBuscaBanda] = useState("");
  const [estruturaTrabalho, definirEstruturaTrabalho] = useState("Estúdio profissional");
  const [modalidadeAtendimento, definirModalidadeAtendimento] = useState("");
  const [tipoEstudio, definirTipoEstudio] = useState("Estúdio profissional");
  const [tipoEstabelecimento, definirTipoEstabelecimento] = useState("");
  const [bairro, definirBairro] = useState("");
  const [logradouro, definirLogradouro] = useState("");
  const [numeroEndereco, definirNumeroEndereco] = useState("");
  const [diasSelecionados, definirDiasSelecionados] = useState<string[]>([]);
  const [horarioInicio, definirHorarioInicio] = useState("");
  const [horarioFim, definirHorarioFim] = useState("");

  const categorias = obterCategorias(tipo, alcance);
  const precisaCidade = tipo !== "sale" && alcance === "Cidade";
  const categoriaCurso = categoria.includes("Cursos") || categoria.includes("Escola de música");
  const mostrarEstilos = tipo !== "sale" && !["Cursos online", "Escola de música online", "Escola de música", "Estúdios de ensaio", "Luthier e serviços", "Locação de Equipamentos e Instrumentos"].includes(categoria);
  const categoriasPrecoBrasil = ["Cursos online", "Gravação e mixagem remota", "Produção musical remota", "Escola de música online", "Músico de sessão online", "Músicos, Cantores e Bandas (Profissional)"];
  const categoriasPrecoCidade = ["Músicos, Cantores e Bandas (Profissional)", "Produção musical", "Gravação e mixagem", "Músico de sessão", "Locação de Equipamentos e Instrumentos"];
  const mostrarPreco = tipo === "sale" || (tipo === "service" && ((alcance === "Brasil" && categoriasPrecoBrasil.includes(categoria)) || (alcance === "Cidade" && categoriasPrecoCidade.includes(categoria))));
  const categoriasComCobranca = ["Gravação e mixagem remota", "Produção musical remota", "Músico de sessão online", "Músicos, Cantores e Bandas (Profissional)", "Locação de Equipamentos e Instrumentos", "Produção musical", "Gravação e mixagem", "Músico de sessão"];
  const mostrarCobranca = modoPreco === "preco" && tipo === "service" && categoriasComCobranca.includes(categoria);
  const mostrarEndereco = precisaCidade && ["Escola de música", "Estúdios de ensaio", "Luthier e serviços", "Gravação e mixagem", "Bares e casas de show"].includes(categoria);

  useEffect(() => {
    const overflowHtml = document.documentElement.style.overflow;
    const overflowBody = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    const teclaEscape = (evento: KeyboardEvent) => { if (evento.key === "Escape") aoFechar(); };
    window.addEventListener("keydown", teclaEscape);
    fecharRef.current?.focus();
    return () => {
      document.documentElement.style.overflow = overflowHtml;
      document.body.style.overflow = overflowBody;
      window.removeEventListener("keydown", teclaEscape);
    };
  }, [aoFechar]);

  useEffect(() => {
    listarEstadosDisponiveis().then(definirEstados).catch(() => definirAviso("Não foi possível carregar a lista de estados."));
  }, []);

  useEffect(() => {
    const controle = new AbortController();
    definirCidades([]);
    if (!estado) { definirCarregandoCidades(false); return () => controle.abort(); }
    definirCarregandoCidades(true);
    listarCidadesCadastradas(estado, controle.signal)
      .then(definirCidades)
      .catch((erro: Error) => { if (erro.name !== "AbortError") definirAviso(erro.message); })
      .finally(() => { if (!controle.signal.aborted) definirCarregandoCidades(false); });
    return () => controle.abort();
  }, [estado]);

  useEffect(() => {
    const controle = new AbortController();
    if (!cidadeAlternativaAberta || !estado) { definirCidadesIbge([]); definirCarregandoCidadesIbge(false); return () => controle.abort(); }
    definirCarregandoCidadesIbge(true);
    listarCidadesDoIbge(estado, controle.signal)
      .then(definirCidadesIbge)
      .catch((erro: Error) => { if (erro.name !== "AbortError") definirAviso(erro.message); })
      .finally(() => { if (!controle.signal.aborted) definirCarregandoCidadesIbge(false); });
    return () => controle.abort();
  }, [estado, cidadeAlternativaAberta]);

  useEffect(() => {
    if (!anuncioId) { definirCarregandoAnuncio(false); return; }
    const controle = new AbortController();
    definirCarregandoAnuncio(true);
    obterMeuAnuncio(token, anuncioId, controle.signal)
      .then((anuncio) => {
        if (controle.signal.aborted) return;
        const detalhes = anuncio.detalhes ?? {};
        const obterLista = (chave: string) => Array.isArray(detalhes[chave]) ? detalhes[chave] as string[] : [];
        const obterTexto = (chave: string) => typeof detalhes[chave] === "string" ? detalhes[chave] as string : "";
        definirTipo(anuncio.tipoAnuncio);
        definirAlcance(anuncio.abrangencia);
        definirCategoria(anuncio.categoria);
        definirTitulo(anuncio.titulo);
        definirDescricao(anuncio.descricao);
        definirEstado(anuncio.siglaUf ?? "");
        definirCodigoIbgeCidade(anuncio.codigoIbgeCidade ?? "");
        definirLocalizacaoAberta(anuncio.abrangencia === "Cidade");
        definirModoPreco(anuncio.precoModo === "A_COMBINAR" ? "combinar" : "preco");
        definirPreco(anuncio.preco ?? "");
        definirAceiteContato(anuncio.aceiteResponsabilidadeContato);
        definirAceiteVenda(anuncio.aceiteCondicoesVenda);
        definirImagem(anuncio.imagemDataUrl ?? "");
        definirRedes(anuncio.redesSociais ?? []);
        definirEstilosSelecionados(obterLista("estilosMusicais"));
        definirPapeis(obterLista("atuacoesMusicais"));
        definirAreas(obterLista("areasCurso"));
        definirInstrumentosSelecionados(obterLista("instrumentosVozes").length ? obterLista("instrumentosVozes") : obterLista("instrumentosAtendidos"));
        definirServicosSelecionados(obterLista("servicosOferecidos"));
        definirCobrancasSelecionadas(obterLista("formasCobranca"));
        definirClassificacaoBuscaBanda(obterTexto("classificacaoBuscaBanda"));
        definirEstruturaTrabalho(obterTexto("estruturaTrabalho") || "Estúdio profissional");
        definirModalidadeAtendimento(obterTexto("modalidadeAtendimento"));
        definirTipoEstudio(obterTexto("tipoEstudio") || "Estúdio profissional");
        definirTipoEstabelecimento(obterTexto("tipoEstabelecimento"));
        definirBairro(obterTexto("bairro"));
        definirLogradouro(obterTexto("logradouro"));
        definirNumeroEndereco(obterTexto("numeroEndereco"));
        definirDiasSelecionados(obterLista("diasAtendimento").length ? obterLista("diasAtendimento") : obterLista("diasFuncionamento"));
        definirHorarioInicio(obterTexto("horarioInicio"));
        definirHorarioFim(obterTexto("horarioFim"));
      })
      .catch((erro: Error) => { if (erro.name !== "AbortError") definirAviso(erro.message); })
      .finally(() => { if (!controle.signal.aborted) definirCarregandoAnuncio(false); });
    return () => controle.abort();
  }, [token, anuncioId]);

  function limparSelecoes() {
    definirAreas([]);
    definirEstilosSelecionados([]);
    definirInstrumentosSelecionados([]);
    definirPapeis([]);
    definirServicosSelecionados([]);
    definirCobrancasSelecionadas([]);
  }

  function mudarTipo(valor: TipoAnuncio) {
    definirTipo(valor);
    definirCategoria(obterCategorias(valor, alcance)[0]);
    limparSelecoes();
  }

  function mudarAlcance(valor: Alcance) {
    definirAlcance(valor);
    definirCategoria(obterCategorias(tipo, valor)[0]);
    limparSelecoes();
  }

  function adicionarRede() {
    if (!enderecoRede.trim()) { definirAviso("Informe o endereço do perfil ou telefone."); return; }
    if (redes.some((rede) => rede.plataforma === plataforma)) { definirAviso("Esta plataforma já foi adicionada."); return; }
    definirRedes((atuais) => [...atuais, { plataforma, endereco: enderecoRede.trim() }]);
    definirEnderecoRede("");
    definirAviso("");
  }

  function carregarImagem(evento: ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0];
    if (!arquivo) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(arquivo.type)) { definirAviso("Selecione uma imagem PNG, JPEG ou WebP."); evento.target.value = ""; return; }
    if (arquivo.size > 1024 * 1024) { definirAviso("A imagem deve ter até 1 MiB."); evento.target.value = ""; return; }
    const leitor = new FileReader();
    leitor.onload = () => definirImagem(String(leitor.result ?? ""));
    leitor.onerror = () => definirAviso("Não foi possível carregar esta imagem.");
    leitor.readAsDataURL(arquivo);
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (salvando) return;
    definirAviso("");
    if (!titulo.trim() || !descricao.trim()) { definirAviso("Preencha o título e a descrição."); return; }
    if (precisaCidade && (!estado || !codigoIbgeCidade)) { definirAviso("Selecione uma cidade validada para o anúncio."); return; }
    if (mostrarPreco && modoPreco === "preco" && !preco) { definirAviso("Informe um preço ou escolha “A combinar”."); return; }
    if (!aceiteContato) { definirAviso("Confirme a responsabilidade pelos dados de contato."); return; }
    if (tipo === "sale" && !aceiteVenda) { definirAviso("Confirme as condições da negociação."); return; }

    const detalhes: Record<string, unknown> = {};
    if (mostrarColaboradores) detalhes.atuacoesMusicais = papeis;
    if (mostrarEstilos) detalhes.estilosMusicais = estilosSelecionados;
    if (categoriaCurso) detalhes.areasCurso = areas;
    if (mostrarInstrumentos) detalhes[categoria === "Luthier e serviços" ? "instrumentosAtendidos" : "instrumentosVozes"] = instrumentosSelecionados;
    if (mostrarLocacao) detalhes.servicosOferecidos = servicosSelecionados;
    if (mostrarCobranca) detalhes.formasCobranca = cobrancasSelecionadas;
    if (categoria === "Tô sem banda" && classificacaoBuscaBanda) detalhes.classificacaoBuscaBanda = classificacaoBuscaBanda;
    if (categoria === "Gravação e mixagem remota") detalhes.estruturaTrabalho = estruturaTrabalho;
    if (mostrarModalidadeEscola && modalidadeAtendimento) detalhes.modalidadeAtendimento = modalidadeAtendimento;
    if (categoria === "Gravação e mixagem") detalhes.tipoEstudio = tipoEstudio;
    if (categoria === "Bares e casas de show" && tipoEstabelecimento) detalhes.tipoEstabelecimento = tipoEstabelecimento;
    if (mostrarEndereco) {
      detalhes.bairro = bairro;
      detalhes.logradouro = logradouro;
      detalhes.numeroEndereco = numeroEndereco;
      if (categoria === "Estúdios de ensaio" || categoria === "Bares e casas de show") detalhes.diasFuncionamento = diasSelecionados;
      else detalhes.diasAtendimento = diasSelecionados;
      detalhes.horarioInicio = horarioInicio;
      detalhes.horarioFim = horarioFim;
    }

    const dados: DadosAnuncioApi = {
      tipoAnuncio: tipo,
      abrangencia: tipo === "sale" ? "Brasil" : alcance,
      categoria,
      titulo: titulo.trim(),
      descricao: descricao.trim(),
      precoModo: mostrarPreco ? modoPreco === "combinar" ? "A_COMBINAR" : "PRECO" : undefined,
      preco: mostrarPreco && modoPreco === "preco" ? preco : undefined,
      siglaUf: precisaCidade ? estado : undefined,
      codigoIbgeCidade: precisaCidade ? codigoIbgeCidade : undefined,
      aceiteResponsabilidadeContato: aceiteContato,
      aceiteCondicoesVenda: tipo === "sale" ? aceiteVenda : false,
      detalhes,
      redesSociais: redes,
      imagemDataUrl: imagem || null
    };
    definirSalvando(true);
    try {
      if (anuncioId) await atualizarMeuAnuncio(token, anuncioId, dados);
      else await criarRascunhoAnuncio(token, dados);
      aoSalvar();
    } catch (erro) {
      definirAviso(erro instanceof Error ? erro.message : "Não foi possível salvar o rascunho. Tente novamente.");
    } finally {
      definirSalvando(false);
    }
  }
  const notaCategoria = detalhesCategoria[categoria] ?? "Descreva seu trabalho, o que oferece e como funciona o atendimento.";
  const mostrarColaboradores = tipo === "community" && ["Colaboração musical online", "Tô sem banda", "Colaboração musical"].includes(categoria);
  const mostrarInstrumentos = tipo === "service" && ["Músico de sessão", "Músico de sessão online", "Luthier e serviços"].includes(categoria);
  const mostrarLocacao = tipo === "service" && categoria === "Locação de Equipamentos e Instrumentos";
  const mostrarModalidadeEscola = categoria === "Escola de música online";
  const cidadesSugeridas = cidadesIbge.filter((item) => !cidadeManual.trim() || item.nomeCidade.toLocaleLowerCase("pt-BR").includes(cidadeManual.trim().toLocaleLowerCase("pt-BR"))).slice(0, 10);
  const diasSemana = ["Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado", "Domingo"];

  if (anuncioId && carregandoAnuncio) return <div className="anuncio-modal-fundo" role="presentation"><section className="anuncio-modal" role="dialog" aria-modal="true" aria-labelledby="anuncio-modal-titulo"><header className="anuncio-modal-cabecalho"><div><h1 id="anuncio-modal-titulo">Editar anúncio</h1><p>Musik · Formulário de anúncio</p></div><button className="anuncio-modal-fechar" type="button" aria-label="Fechar" onClick={aoFechar}>×</button></header><p role="status">Carregando os dados do anúncio...</p></section></div>;

  return <div className="anuncio-modal-fundo" role="presentation" onMouseDown={(evento) => { if (evento.target === evento.currentTarget) aoFechar(); }}>
    <section className="anuncio-modal" role="dialog" aria-modal="true" aria-labelledby="anuncio-modal-titulo">
      <header className="anuncio-modal-cabecalho">
        <div><h1 id="anuncio-modal-titulo">{anuncioId ? "Editar anúncio" : "Criar anúncio"}</h1><p>Musik · Formulário de anúncio</p></div>
        <button ref={fecharRef} className="anuncio-modal-fechar" type="button" aria-label="Fechar" onClick={aoFechar}>×</button>
      </header>

      <form onSubmit={enviar}>
        <div className="anuncio-modal-campos">
          <label className="anuncio-campo"><span>O que você deseja?</span>
            <select value={tipo} disabled={Boolean(anuncioId)} onChange={(evento) => mudarTipo(evento.target.value as TipoAnuncio)}>
              <option value="service">Prestar serviços como profissional ou empresa</option>
              <option value="sale">Vender um equipamento ou instrumento</option>
              <option value="community">Divulgar meu projeto musical e colaborar</option>
            </select>
          </label>

          {tipo !== "sale" && <label className="anuncio-campo"><span>O seu anúncio deve aparecer para?</span>
            <select value={alcance} disabled={Boolean(anuncioId)} onChange={(evento) => mudarAlcance(evento.target.value as Alcance)}>
              <option value="Brasil">Brasil</option><option value="Cidade">Cidade</option>
            </select>
          </label>}

          {precisaCidade && <section className="anuncio-localizacao">
            <button className="anuncio-detalhes-toggle" type="button" aria-expanded={localizacaoAberta} onClick={() => definirLocalizacaoAberta((aberto) => !aberto)}>
              <span aria-hidden="true">{localizacaoAberta ? "⌄" : "›"}</span> Escolha sua cidade
            </button>
            {localizacaoAberta && <div className="anuncio-localizacao-painel">
              <label className="anuncio-campo"><span>Estado</span>
                <select value={estado} onChange={(evento) => { definirEstado(evento.target.value); definirCodigoIbgeCidade(""); definirCidadeManual(""); }}>
                  <option value="">Selecione um estado</option>{estados.map((item) => <option key={item.siglaUf} value={item.siglaUf}>{item.nomeUf}</option>)}
                </select>
              </label>
              <label className="anuncio-campo"><span>Cidade</span>
                <select value={codigoIbgeCidade} onChange={(evento) => { definirCodigoIbgeCidade(evento.target.value); definirCidadeManual(""); }} disabled={!estado || carregandoCidades} required={!codigoIbgeCidade && !cidadeAlternativaAberta}>
                  <option value="">{carregandoCidades ? "Carregando cidades..." : estado ? "Selecione uma cidade" : "Selecione primeiro um estado"}</option>
                  {codigoIbgeCidade && cidadeManual && !cidades.some((item) => item.codigoIbge === codigoIbgeCidade) && <option value={codigoIbgeCidade}>{cidadeManual}</option>}
                  {cidades.map((item) => <option key={item.codigoIbge} value={item.codigoIbge}>{item.nomeCidade}</option>)}
                </select>
              </label>
              <button className="anuncio-detalhes-toggle" type="button" aria-expanded={cidadeAlternativaAberta} onClick={() => definirCidadeAlternativaAberta((aberto) => !aberto)}>
                <span aria-hidden="true">{cidadeAlternativaAberta ? "⌄" : "›"}</span> Sua cidade não está na lista? Incluir cidade
              </button>
              {cidadeAlternativaAberta && <label className="anuncio-campo"><span>Nome da cidade</span>
                <input value={cidadeManual} onChange={(evento) => { definirCidadeManual(evento.target.value); definirCodigoIbgeCidade(""); }} maxLength={100} placeholder="Digite o nome da cidade" />
                {carregandoCidadesIbge && <small>Consultando municípios do IBGE...</small>}
                {cidadeManual.trim().length >= 2 && !carregandoCidadesIbge && <select aria-label="Selecione o município validado pelo IBGE" value={codigoIbgeCidade} onChange={(evento) => { definirCodigoIbgeCidade(evento.target.value); const selecionada = cidadesIbge.find((item) => item.codigoIbge === evento.target.value); if (selecionada) definirCidadeManual(selecionada.nomeCidade); }} required={!codigoIbgeCidade}><option value="">Selecione o município correspondente</option>{cidadesSugeridas.map((item) => <option key={item.codigoIbge} value={item.codigoIbge}>{item.nomeCidade}</option>)}</select>}
              </label>}
            </div>}
          </section>}

          <label className="anuncio-campo"><span>Categoria do anúncio</span>
            <select value={categoria} disabled={Boolean(anuncioId)} onChange={(evento) => { definirCategoria(evento.target.value); limparSelecoes(); definirMostrarDetalhes(false); }}>
              {categorias.map((item) => <option key={item} value={item}>{item === "Músicos, Cantores e Bandas (Autoral/Hobby)" ? "Músicos, Cantores e Bandas (Hobby)" : item}</option>)}
            </select>
            <button className="anuncio-detalhes-toggle" type="button" aria-expanded={mostrarDetalhes} onClick={() => definirMostrarDetalhes((aberto) => !aberto)}>
              <span aria-hidden="true">{mostrarDetalhes ? "⌄" : "›"}</span> Detalhes da categoria
            </button>
            {mostrarDetalhes && <small className="anuncio-detalhes-texto">{notaCategoria}</small>}
          </label>

          {tipo === "community" && categoria === "Tô sem banda" && <label className="anuncio-campo"><span>Como você procura uma banda?</span><select value={classificacaoBuscaBanda} onChange={(evento) => definirClassificacaoBuscaBanda(evento.target.value)}><option value="">Selecione uma opção</option><option>Hobby</option><option>Profissional</option></select></label>}

          {mostrarColaboradores && <div className="anuncio-campo"><span>{categoria === "Tô sem banda" ? "Você toca, canta ou atua como?" : "Você colabora como?"}</span>
            <MultiSelect placeholder="Selecione as opções" opcoes={papeisMusicais} selecionados={papeis} aoAlterar={definirPapeis} />
          </div>}

          {tipo === "service" && categoria === "Bares e casas de show" && <fieldset className="anuncio-campo anuncio-fieldset"><legend>Tipo de estabelecimento</legend><div className="anuncio-opcoes-radio"><label><input type="radio" name="tipo-estabelecimento" value="Bar" checked={tipoEstabelecimento === "Bar"} onChange={() => definirTipoEstabelecimento("Bar")} />Bar</label><label><input type="radio" name="tipo-estabelecimento" value="Casa de show" checked={tipoEstabelecimento === "Casa de show"} onChange={() => definirTipoEstabelecimento("Casa de show")} />Casa de show</label></div></fieldset>}

          {tipo === "service" && categoria === "Gravação e mixagem" && <fieldset className="anuncio-campo anuncio-fieldset"><legend>Tipo de estúdio</legend><div className="anuncio-opcoes-radio"><label><input type="radio" name="tipo-estudio" value="Estúdio profissional" checked={tipoEstudio === "Estúdio profissional"} onChange={() => definirTipoEstudio("Estúdio profissional")} />Estúdio profissional</label><label><input type="radio" name="tipo-estudio" value="Home studio" checked={tipoEstudio === "Home studio"} onChange={() => definirTipoEstudio("Home studio")} />Home studio</label></div></fieldset>}

          {mostrarInstrumentos && <div className="anuncio-campo"><span>{categoria === "Luthier e serviços" ? "Instrumentos atendidos" : "Instrumentos ou vozes"}</span>
            <MultiSelect placeholder="Selecione as opções" opcoes={instrumentos} selecionados={instrumentosSelecionados} aoAlterar={definirInstrumentosSelecionados} />
          </div>}

          {mostrarLocacao && <div className="anuncio-campo"><span>O que você oferece?</span>
            <MultiSelect placeholder="Selecione os serviços oferecidos" opcoes={["Locação de instrumentos", "Locação de equipamentos", "Sonorização", "Técnico de som", "Técnico de palco"]} selecionados={servicosSelecionados} aoAlterar={definirServicosSelecionados} />
          </div>}

          {categoriaCurso && <div className="anuncio-campo"><span>Área do curso</span>
            <MultiSelect placeholder="Selecione as áreas do curso" opcoes={areasCurso} selecionados={areas} aoAlterar={definirAreas} />
          </div>}

          {categoria === "Gravação e mixagem remota" && <label className="anuncio-campo"><span>Estrutura de trabalho</span><select value={estruturaTrabalho} onChange={(evento) => definirEstruturaTrabalho(evento.target.value)}><option>Estúdio profissional</option><option>Home studio</option><option>Ambos</option></select></label>}

          {mostrarModalidadeEscola && <fieldset className="anuncio-campo anuncio-fieldset"><legend>Modalidade de atendimento</legend><div className="anuncio-opcoes-radio anuncio-opcoes-radio-coluna">
            <label><input type="radio" name="modalidade-escola" value="Aulas online com horário marcado" checked={modalidadeAtendimento === "Aulas online com horário marcado"} onChange={() => definirModalidadeAtendimento("Aulas online com horário marcado")} />Aulas online com horário marcado</label>
            <label><input type="radio" name="modalidade-escola" value="Cursos online para acessar quando quiser" checked={modalidadeAtendimento === "Cursos online para acessar quando quiser"} onChange={() => definirModalidadeAtendimento("Cursos online para acessar quando quiser")} />Cursos online para acessar quando quiser</label>
            <label><input type="radio" name="modalidade-escola" value="Oferece as duas modalidades" checked={modalidadeAtendimento === "Oferece as duas modalidades"} onChange={() => definirModalidadeAtendimento("Oferece as duas modalidades")} />Oferece as duas modalidades</label>
          </div></fieldset>}

          {mostrarEndereco && <details className="anuncio-endereco"><summary>Endereço e horário de atendimento</summary><div className="anuncio-grade-endereco">
            <label className="anuncio-campo"><span>Bairro</span><input value={bairro} onChange={(evento) => definirBairro(evento.target.value)} maxLength={100} placeholder="Ex.: Centro" /></label>
            <label className="anuncio-campo"><span>Rua ou avenida</span><input value={logradouro} onChange={(evento) => definirLogradouro(evento.target.value)} maxLength={150} placeholder="Ex.: Rua das Flores" /></label>
            <label className="anuncio-campo"><span>Número</span><input value={numeroEndereco} onChange={(evento) => definirNumeroEndereco(evento.target.value)} maxLength={20} placeholder="Ex.: 123" /></label>
            <fieldset className="anuncio-campo anuncio-fieldset"><legend>Dias de atendimento/funcionamento</legend><div className="anuncio-opcoes-radio anuncio-opcoes-radio-coluna">{diasSemana.map((dia) => <label key={dia}><input type="checkbox" checked={diasSelecionados.includes(dia)} onChange={(evento) => definirDiasSelecionados((atuais) => evento.target.checked ? [...atuais, dia] : atuais.filter((item) => item !== dia))} />{dia}</label>)}</div></fieldset>
            <label className="anuncio-campo"><span>Horário inicial</span><input type="time" value={horarioInicio} onChange={(evento) => definirHorarioInicio(evento.target.value)} /></label>
            <label className="anuncio-campo"><span>Horário final</span><input type="time" value={horarioFim} onChange={(evento) => definirHorarioFim(evento.target.value)} /></label>
          </div></details>}

          {mostrarEstilos && <div className="anuncio-campo"><span>Estilo musical</span><MultiSelect placeholder="Selecione os estilos musicais" opcoes={estilos} selecionados={estilosSelecionados} aoAlterar={definirEstilosSelecionados} /></div>}

          <label className="anuncio-campo"><span>Título do anúncio</span>
            <input value={titulo} onChange={(evento) => definirTitulo(evento.target.value)} maxLength={80} placeholder={tipo === "sale" ? "Ex.: Guitarra elétrica em ótimo estado" : "Ex.: Curso online de guitarra para iniciantes"} required />
            <small className="anuncio-contador">{titulo.length}/80</small>
          </label>

          <label className="anuncio-campo"><span>Descrição do anúncio</span>
            <textarea value={descricao} onChange={(evento) => definirDescricao(evento.target.value)} maxLength={2000} rows={4} placeholder={tipo === "sale" ? "Descreva o produto, seu estado e as condições de negociação..." : "Apresente seu trabalho, o que oferece e como funciona o atendimento..."} required />
          </label>          {mostrarPreco && <fieldset className="anuncio-campo anuncio-fieldset"><legend>Preço</legend>
            <div className="anuncio-opcoes-radio">
              <label><input type="radio" name="modo-preco" checked={modoPreco === "preco"} onChange={() => definirModoPreco("preco")} />Informar preço</label>
              <label><input type="radio" name="modo-preco" checked={modoPreco === "combinar"} onChange={() => definirModoPreco("combinar")} />A combinar</label>
            </div>
            {modoPreco === "preco" && <div className="anuncio-preco-input"><span>R$</span><input type="number" min="0" step="0.01" value={preco} onChange={(evento) => definirPreco(evento.target.value)} placeholder="0,00" aria-label="Preço em reais" required /></div>}
          </fieldset>}

          {tipo === "sale" && <label className="anuncio-campo"><span>Condição do produto</span><select value={condicao} onChange={(evento) => definirCondicao(evento.target.value)}><option>Novo</option><option>Usado</option></select></label>}

          {mostrarCobranca && <div className="anuncio-campo"><span>Forma de cobrança</span><small>Selecione uma ou mais opções.</small>
            <MultiSelect placeholder="Selecione as formas de cobrança" opcoes={categoria === "Músicos, Cantores e Bandas (Profissional)" ? ["Por show", "Por hora"] : categoria === "Locação de Equipamentos e Instrumentos" ? ["Por hora", "Por trabalho"] : ["Por música", "Por hora", "Por trabalho"]} selecionados={cobrancasSelecionadas} aoAlterar={definirCobrancasSelecionadas} />
          </div>}

          <div className="anuncio-campo"><span>Imagem do anúncio</span><small>Opcional. Sem imagem própria, um avatar musical será exibido automaticamente.</small>
            <div className="anuncio-imagem">
              {imagem ? <img src={imagem} alt="Prévia da imagem do anúncio" /> : <span aria-hidden="true">♫</span>}
              <div><Botao variante="contorno" type="button" onClick={() => imagemRef.current?.click()}>Selecionar imagem</Botao>{imagem && <Botao variante="texto" type="button" onClick={() => { definirImagem(""); if (imagemRef.current) imagemRef.current.value = ""; }}>Remover imagem</Botao>}</div>
              <input ref={imagemRef} className="anuncio-imagem-input" type="file" accept="image/png,image/jpeg,image/webp" onChange={carregarImagem} />
            </div>
          </div>

          <div className="anuncio-campo"><span>Redes sociais e plataformas musicais</span><small>Opcional · Inclua links para seus perfis ou um telefone de contato.</small>
            {redes.map((rede, indice) => <div className="anuncio-rede" key={rede.plataforma + indice}>
              <span><strong>{rede.plataforma}</strong> · {rede.endereco}</span>
              <button type="button" onClick={() => definirRedes((atuais) => atuais.filter((_, i) => i !== indice))}>Remover</button>
            </div>)}
            <div className="anuncio-adicionar-rede">
              <select value={plataforma} onChange={(evento) => definirPlataforma(evento.target.value)} aria-label="Plataforma">{plataformas.map((item) => <option key={item}>{item}</option>)}</select>
              <input value={enderecoRede} onChange={(evento) => definirEnderecoRede(evento.target.value)} placeholder={plataforma === "WhatsApp" ? "Ex.: (41) 99999-9999" : "Endereço do perfil"} aria-label="Endereço do perfil ou telefone" />
              <Botao variante="contorno" type="button" onClick={adicionarRede}>Adicionar</Botao>
            </div>
          </div>

          <div className="anuncio-responsabilidade">
            <p>Quem publica é responsável pelos dados de contato divulgados e deve ter autorização para compartilhar informações de terceiros. O Musik não intermedeia as negociações.</p>
            <label><input type="checkbox" checked={aceiteContato} onChange={(evento) => definirAceiteContato(evento.target.checked)} /><span>Li e estou ciente de que sou responsável pelos dados de contato que publico e de que devo ter autorização para divulgar dados de terceiros.</span></label>
          </div>

          {tipo === "sale" && <div className="anuncio-responsabilidade anuncio-responsabilidade-venda">
            <strong>Atenção: responsabilidade pela negociação</strong>
            <p>O Musik não participa das negociações. Pagamento, envio, entrega e verificação do produto são responsabilidades das partes.</p>
            <label><input type="checkbox" checked={aceiteVenda} onChange={(evento) => definirAceiteVenda(evento.target.checked)} /><span>Li e estou ciente das condições e responsabilidades da negociação.</span></label>
          </div>}

          <section className="anuncio-previa" aria-live="polite">
            <span>Prévia do anúncio</span>
            <article><div>{imagem ? <img src={imagem} alt="" /> : "♫"}</div><section>
              <h2>{titulo || "Título do seu anúncio"}</h2><p>{categoria}</p><p>{descricao || "A descrição do anúncio aparecerá aqui."}</p>
            </section></article>
          </section>
        </div>

        {aviso && <p className="anuncio-form-aviso" role="alert">{aviso}</p>}
        <footer className="anuncio-modal-acoes">
          <Botao variante="contorno" type="button" onClick={aoFechar} disabled={salvando || carregandoAnuncio}>Cancelar</Botao>
          <Botao variante="primario" type="submit" disabled={salvando || carregandoAnuncio}>{salvando ? "Salvando..." : anuncioId ? "Salvar alterações" : "Salvar rascunho"}</Botao>
        </footer>
      </form>
    </section>
  </div>;
}
import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
  UnauthorizedException
} from "@nestjs/common";
import { createHash } from "node:crypto";
import type { PoolClient } from "pg";
import { BancoDados } from "../../database/databaseConnection";
import { SalvarAnuncioDto } from "./dto/saveAdvertisementDto";

type TipoAnuncio = "service" | "sale" | "community";
type Abrangencia = "Brasil" | "Cidade";
type TipoCampo = "lista" | "texto" | "horario";
type CampoCategoria = { coluna: string; tipo: TipoCampo; max?: number; valores?: string[] };
type EspecificacaoCategoria = { tabela: string; tipo: TipoAnuncio; abrangencia: Abrangencia; categoria: string; campos: Record<string, CampoCategoria> };
type CidadeValidada = { siglaUf: string; codigoIbge: string; nomeCidade: string; idCidade?: string };
type ImagemAnuncio = { nomeArquivo: string; tipoMime: string; tamanhoBytes: number; hash: string; conteudo: Buffer };
type RegistroAnuncio = {
  id: string;
  tipoAnuncio: TipoAnuncio;
  abrangencia: Abrangencia;
  idCidade: string | null;
  codigoIbgeCidade: string | null;
  siglaUf: string | null;
  cidade: string | null;
  categoria: string;
  titulo: string;
  descricao: string;
  precoModo: "PRECO" | "A_COMBINAR" | null;
  preco: string | null;
  imagemUrl: string | null;
  status: "RASCUNHO" | "ATIVO" | "ENCERRADO" | "CANCELADO";
  aceiteResponsabilidadeContato: boolean;
  aceiteCondicoesVenda: boolean;
  criadoEm: Date;
  atualizadoEm: Date;
  publicadoEm: Date | null;
  expiraEm: Date | null;
  prazoVigenciaDias: number | null;
  renovadoParaId: string | null;
};

const LISTA = (coluna: string): CampoCategoria => ({ coluna, tipo: "lista", max: 50 });
const TEXTO = (coluna: string, max: number, valores?: string[]): CampoCategoria => ({ coluna, tipo: "texto", max, valores });
const HORARIO = (coluna: string): CampoCategoria => ({ coluna, tipo: "horario" });
const ESPECIFICACOES: Record<string, EspecificacaoCategoria> = {};
function registrar(tipo: TipoAnuncio, abrangencia: Abrangencia, categoria: string, tabela: string, campos: Record<string, CampoCategoria>) {
  ESPECIFICACOES[[tipo, abrangencia, categoria].join("|")] = { tipo, abrangencia, categoria, tabela, campos };
}

registrar("community", "Brasil", "Colaboração musical online", "anuncio_brasil_colaboracao_musical_online", { atuacoesMusicais: LISTA("atuacoes_musicais"), estilosMusicais: LISTA("estilos_musicais") });
registrar("community", "Brasil", "Músicos, Cantores e Bandas (Autoral/Hobby)", "anuncio_brasil_musicos_cantores_bandas_hobby", { estilosMusicais: LISTA("estilos_musicais") });
registrar("service", "Brasil", "Cursos online", "anuncio_brasil_cursos_online", { areasCurso: LISTA("areas_curso") });
registrar("service", "Brasil", "Gravação e mixagem remota", "anuncio_brasil_gravacao_mixagem_remota", { estruturaTrabalho: TEXTO("estrutura_trabalho", 30, ["Estúdio profissional", "Home studio", "Ambos"]), estilosMusicais: LISTA("estilos_musicais"), formasCobranca: LISTA("formas_cobranca") });
registrar("service", "Brasil", "Produção musical remota", "anuncio_brasil_producao_musical_remota", { estilosMusicais: LISTA("estilos_musicais"), formasCobranca: LISTA("formas_cobranca") });
registrar("service", "Brasil", "Escola de música online", "anuncio_brasil_escola_musica_online", { areasCurso: LISTA("areas_curso"), modalidadeAtendimento: TEXTO("modalidade_atendimento", 60, ["Aulas online com horário marcado", "Cursos online para acessar quando quiser", "Oferece as duas modalidades"]) });
registrar("service", "Brasil", "Músico de sessão online", "anuncio_brasil_musico_sessao_online", { instrumentosVozes: LISTA("instrumentos_vozes"), estilosMusicais: LISTA("estilos_musicais"), formasCobranca: LISTA("formas_cobranca") });
registrar("service", "Brasil", "Músicos, Cantores e Bandas (Profissional)", "anuncio_brasil_musicos_cantores_bandas_profissional", { estilosMusicais: LISTA("estilos_musicais"), formasCobranca: LISTA("formas_cobranca") });
registrar("sale", "Brasil", "Equipamentos e instrumentos", "anuncio_brasil_equipamentos_instrumentos", { condicaoProduto: TEXTO("condicao_produto", 10, ["Novo", "Usado"]) });
registrar("community", "Cidade", "Músicos, Cantores e Bandas (Autoral/Hobby)", "anuncio_cidade_musicos_cantores_bandas_hobby", { estilosMusicais: LISTA("estilos_musicais") });
registrar("community", "Cidade", "Tô sem banda", "anuncio_cidade_to_sem_banda", { classificacaoBuscaBanda: TEXTO("classificacao_busca_banda", 20, ["Hobby", "Profissional"]), atuacoesMusicais: LISTA("atuacoes_musicais"), estilosMusicais: LISTA("estilos_musicais") });
registrar("community", "Cidade", "Colaboração musical", "anuncio_cidade_colaboracao_musical", { atuacoesMusicais: LISTA("atuacoes_musicais"), estilosMusicais: LISTA("estilos_musicais") });
registrar("service", "Cidade", "Escola de música", "anuncio_cidade_escola_musica", { areasCurso: LISTA("areas_curso"), bairro: TEXTO("bairro", 100), logradouro: TEXTO("logradouro", 150), numeroEndereco: TEXTO("numero_endereco", 20), diasAtendimento: LISTA("dias_atendimento"), horarioInicio: HORARIO("horario_inicio"), horarioFim: HORARIO("horario_fim") });
registrar("service", "Cidade", "Estúdios de ensaio", "anuncio_cidade_estudios_ensaio", { bairro: TEXTO("bairro", 100), logradouro: TEXTO("logradouro", 150), numeroEndereco: TEXTO("numero_endereco", 20), diasFuncionamento: LISTA("dias_funcionamento"), horarioInicio: HORARIO("horario_inicio"), horarioFim: HORARIO("horario_fim") });
registrar("service", "Cidade", "Luthier e serviços", "anuncio_cidade_luthier_servicos", { instrumentosAtendidos: LISTA("instrumentos_atendidos"), bairro: TEXTO("bairro", 100), logradouro: TEXTO("logradouro", 150), numeroEndereco: TEXTO("numero_endereco", 20), diasAtendimento: LISTA("dias_atendimento"), horarioInicio: HORARIO("horario_inicio"), horarioFim: HORARIO("horario_fim") });
registrar("service", "Cidade", "Locação de Equipamentos e Instrumentos", "anuncio_cidade_locacao_equipamentos_instrumentos", { servicosOferecidos: LISTA("servicos_oferecidos"), formasCobranca: LISTA("formas_cobranca") });
registrar("service", "Cidade", "Músicos, Cantores e Bandas (Profissional)", "anuncio_cidade_musicos_cantores_bandas_profissional", { estilosMusicais: LISTA("estilos_musicais"), formasCobranca: LISTA("formas_cobranca") });
registrar("service", "Cidade", "Produção musical", "anuncio_cidade_producao_musical", { estilosMusicais: LISTA("estilos_musicais"), formasCobranca: LISTA("formas_cobranca") });
registrar("service", "Cidade", "Gravação e mixagem", "anuncio_cidade_gravacao_mixagem", { tipoEstudio: TEXTO("tipo_estudio", 30, ["Estúdio profissional", "Home studio"]), estilosMusicais: LISTA("estilos_musicais"), bairro: TEXTO("bairro", 100), logradouro: TEXTO("logradouro", 150), numeroEndereco: TEXTO("numero_endereco", 20), diasAtendimento: LISTA("dias_atendimento"), horarioInicio: HORARIO("horario_inicio"), horarioFim: HORARIO("horario_fim"), formasCobranca: LISTA("formas_cobranca") });
registrar("service", "Cidade", "Músico de sessão", "anuncio_cidade_musico_sessao", { instrumentosVozes: LISTA("instrumentos_vozes"), estilosMusicais: LISTA("estilos_musicais"), formasCobranca: LISTA("formas_cobranca") });
registrar("service", "Cidade", "Bares e casas de show", "anuncio_cidade_bares_casas_de_show", { tipoEstabelecimento: TEXTO("tipo_estabelecimento", 20, ["Bar", "Casa de show"]), bairro: TEXTO("bairro", 100), logradouro: TEXTO("logradouro", 150), numeroEndereco: TEXTO("numero_endereco", 20), diasFuncionamento: LISTA("dias_funcionamento"), horarioInicio: HORARIO("horario_inicio"), horarioFim: HORARIO("horario_fim") });

const STATUS = ["RASCUNHO", "ATIVO", "ENCERRADO", "CANCELADO"] as const;
const CATEGORIAS_COM_PRECO = new Set([
  "sale|Brasil|Equipamentos e instrumentos",
  "service|Brasil|Cursos online", "service|Brasil|Gravação e mixagem remota", "service|Brasil|Produção musical remota", "service|Brasil|Escola de música online", "service|Brasil|Músico de sessão online", "service|Brasil|Músicos, Cantores e Bandas (Profissional)",
  "service|Cidade|Músicos, Cantores e Bandas (Profissional)", "service|Cidade|Produção musical", "service|Cidade|Gravação e mixagem", "service|Cidade|Músico de sessão", "service|Cidade|Locação de Equipamentos e Instrumentos"
]);

@Injectable()
export class AnunciosServico {
  constructor(@Inject(BancoDados) private readonly banco: BancoDados) {}

  async criarRascunho(idUsuario: string, dados: SalvarAnuncioDto) {
    const preparada = await this.prepararDados(dados);
    const cidade = await this.validarCidade(dados);
    return this.transacionar(async (conexao) => {
      await this.exigirUsuarioAtivo(conexao, idUsuario);
      const idCidade = await this.persistirCidade(conexao, cidade);
      const criado = await conexao.query<{ id_anuncio: string }>(
        "INSERT INTO public.anuncios (id_usuario, tipo_anuncio, abrangencia, id_cidade, categoria, titulo, descricao, preco_modo, preco, status, aceite_responsabilidade_contato, aceite_condicoes_venda) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'RASCUNHO',$10,$11) RETURNING id_anuncio::text",
        [idUsuario, dados.tipoAnuncio, dados.abrangencia, idCidade, dados.categoria.trim(), dados.titulo.trim(), dados.descricao.trim(), dados.precoModo ?? null, preparada.preco, dados.aceiteResponsabilidadeContato, dados.aceiteCondicoesVenda ?? false]
      );
      const id = criado.rows[0].id_anuncio;
      await this.gravarDetalhes(conexao, id, preparada.especificacao, preparada.detalhes);
      await this.gravarRedes(conexao, id, preparada.redes);
      if (preparada.imagem) await this.gravarImagem(conexao, id, preparada.imagem);
      await conexao.query(
        "INSERT INTO public.anuncios_status_historico (id_anuncio,status_anterior,status_novo,acao,origem,id_usuario_responsavel) VALUES ($1,NULL,'RASCUNHO','CRIACAO','USUARIO',$2)",
        [id, idUsuario]
      );
      return this.obterDoUsuarioComConexao(conexao, idUsuario, id);
    });
  }

  async contarAtivosDoUsuario(idUsuario: string) {
    await this.encerrarVencidos();
    await this.exigirUsuarioAtivoForaTransacao(idUsuario);
    const resultado = await this.banco.consultar<{ quantidade: string }>(
      "SELECT COUNT(*)::text AS quantidade FROM public.anuncios WHERE id_usuario=$1 AND status='ATIVO' AND expira_em > CURRENT_TIMESTAMP",
      [idUsuario]
    );
    return { anunciosAtivos: Number(resultado.rows[0]?.quantidade ?? 0) };
  }

  async listarDoUsuario(idUsuario: string, status?: string, paginaTexto?: string, limiteTexto?: string) {
    await this.encerrarVencidos();
    if (status && !STATUS.includes(status as typeof STATUS[number])) throw new BadRequestException("Situação de anúncio inválida.");
    const pagina = this.numeroPaginacao(paginaTexto, 1, 100000);
    const limite = this.numeroPaginacao(limiteTexto, 20, 100);
    await this.exigirUsuarioAtivoForaTransacao(idUsuario);
    const filtros: unknown[] = [idUsuario];
    let filtroStatus = "";
    if (status) { filtros.push(status); filtroStatus = " AND a.status = $2"; }
    const indiceLimite = filtros.length + 1;
    filtros.push(limite);
    const indiceDeslocamento = filtros.length + 1;
    filtros.push((pagina - 1) * limite);
    const resultado = await this.banco.consultar<RegistroAnuncio & { total: string }>(
      'SELECT a.id_anuncio::text AS id, a.tipo_anuncio AS "tipoAnuncio", a.abrangencia, a.id_cidade::text AS "idCidade", c.codigo_ibge AS "codigoIbgeCidade", c.sigla_uf AS "siglaUf", c.nome_cidade AS cidade, a.categoria, a.titulo, a.descricao, a.preco_modo AS "precoModo", a.preco::text, a.imagem_url AS "imagemUrl", a.status, a.aceite_responsabilidade_contato AS "aceiteResponsabilidadeContato", a.aceite_condicoes_venda AS "aceiteCondicoesVenda", a.criado_em AS "criadoEm", a.atualizado_em AS "atualizadoEm", a.publicado_em AS "publicadoEm", a.expira_em AS "expiraEm", a.prazo_vigencia_dias AS "prazoVigenciaDias", a.renovado_para_id::text AS "renovadoParaId", COUNT(*) OVER()::text AS total FROM public.anuncios a LEFT JOIN public.cidades c ON c.id_cidade = a.id_cidade WHERE a.id_usuario = $1' + filtroStatus + ` ORDER BY a.criado_em DESC, a.id_anuncio DESC LIMIT $${indiceLimite} OFFSET $${indiceDeslocamento}`,
      filtros
    );
    return { anuncios: resultado.rows.map(({ total: _total, ...anuncio }) => anuncio), total: Number(resultado.rows[0]?.total ?? 0), pagina, limite };
  }

  async obterDoUsuario(idUsuario: string, idAnuncio: string) {
    this.validarId(idAnuncio);
    await this.encerrarVencidos();
    return this.transacionar((conexao) => this.obterDoUsuarioComConexao(conexao, idUsuario, idAnuncio));
  }

  async atualizarDoUsuario(idUsuario: string, idAnuncio: string, dados: SalvarAnuncioDto) {
    this.validarId(idAnuncio);
    const preparada = await this.prepararDados(dados);
    const cidade = await this.validarCidade(dados);
    return this.transacionar(async (conexao) => {
      await this.exigirUsuarioAtivo(conexao, idUsuario);
      const anterior = await conexao.query<{ tipo_anuncio: TipoAnuncio; abrangencia: Abrangencia; categoria: string; status: "RASCUNHO" | "ATIVO" }>(
        "SELECT tipo_anuncio, abrangencia, categoria, status FROM public.anuncios WHERE id_anuncio=$1 AND id_usuario=$2 FOR UPDATE",
        [idAnuncio, idUsuario]
      );
      const atual = anterior.rows[0];
      if (!atual) throw new NotFoundException("O anúncio não foi encontrado.");
      if (atual.status !== "RASCUNHO" && atual.status !== "ATIVO") throw new ConflictException("Somente anúncios em rascunho ou ativos podem ser editados.");
      if (atual.tipo_anuncio !== dados.tipoAnuncio || atual.abrangencia !== dados.abrangencia || atual.categoria !== dados.categoria.trim()) {
        throw new BadRequestException("A edição precisa preservar tipo, abrangência e categoria do anúncio.");
      }
      const idCidade = await this.persistirCidade(conexao, cidade);
      await conexao.query(
        "UPDATE public.anuncios SET id_cidade=$3, titulo=$4, descricao=$5, preco_modo=$6, preco=$7, aceite_responsabilidade_contato=$8, aceite_condicoes_venda=$9, atualizado_em=CURRENT_TIMESTAMP WHERE id_anuncio=$1 AND id_usuario=$2",
        [idAnuncio, idUsuario, idCidade, dados.titulo.trim(), dados.descricao.trim(), dados.precoModo ?? null, preparada.preco, dados.aceiteResponsabilidadeContato, dados.aceiteCondicoesVenda ?? false]
      );
      await this.gravarDetalhes(conexao, idAnuncio, preparada.especificacao, preparada.detalhes);
      await conexao.query("DELETE FROM public.anuncios_redes_sociais WHERE id_anuncio=$1", [idAnuncio]);
      await this.gravarRedes(conexao, idAnuncio, preparada.redes);
      if (Object.prototype.hasOwnProperty.call(dados, "imagemDataUrl")) {
        await conexao.query("DELETE FROM public.anuncios_imagens WHERE id_anuncio=$1", [idAnuncio]);
        await conexao.query("UPDATE public.anuncios SET imagem_url=NULL WHERE id_anuncio=$1", [idAnuncio]);
        if (preparada.imagem) await this.gravarImagem(conexao, idAnuncio, preparada.imagem);
      }
      await conexao.query(
        "INSERT INTO public.anuncios_status_historico (id_anuncio,status_anterior,status_novo,acao,origem,id_usuario_responsavel) VALUES ($1,$2,$2,'EDICAO','USUARIO',$3)",
        [idAnuncio, atual.status, idUsuario]
      );
      return this.obterDoUsuarioComConexao(conexao, idUsuario, idAnuncio);
    });
  }

  async publicar(idUsuario: string, idAnuncio: string) {
    this.validarId(idAnuncio);
    await this.encerrarVencidos();
    return this.transacionar(async (conexao) => {
      await this.exigirUsuarioAtivo(conexao, idUsuario);
      const registro = await conexao.query<{ status: string; categoria: string }>(
        "SELECT status, categoria FROM public.anuncios WHERE id_anuncio=$1 AND id_usuario=$2 FOR UPDATE",
        [idAnuncio, idUsuario]
      );
      if (!registro.rows[0]) throw new NotFoundException("O anúncio não foi encontrado.");
      if (registro.rows[0].status !== "RASCUNHO") throw new ConflictException("Somente um rascunho pode ser publicado.");
      const prazo = registro.rows[0].categoria === "Bares e casas de show" ? 365 : 180;
      await conexao.query(
        "UPDATE public.anuncios SET status='ATIVO', publicado_em=CURRENT_TIMESTAMP, expira_em=CURRENT_TIMESTAMP + make_interval(days => $2::integer), prazo_vigencia_dias=$3::smallint, encerrado_em=NULL, motivo_encerramento=NULL, atualizado_em=CURRENT_TIMESTAMP WHERE id_anuncio=$1",
        [idAnuncio, prazo, prazo]
      );
      await conexao.query(
        "INSERT INTO public.anuncios_status_historico (id_anuncio,status_anterior,status_novo,acao,origem,id_usuario_responsavel) VALUES ($1,'RASCUNHO','ATIVO','PUBLICACAO','USUARIO',$2)",
        [idAnuncio, idUsuario]
      );
      return this.obterDoUsuarioComConexao(conexao, idUsuario, idAnuncio);
    });
  }

  async encerrar(idUsuario: string, idAnuncio: string) {
    this.validarId(idAnuncio);
    await this.encerrarVencidos();
    return this.transacionar(async (conexao) => {
      await this.exigirUsuarioAtivo(conexao, idUsuario);
      const registro = await conexao.query<{ status: string }>(
        "SELECT status FROM public.anuncios WHERE id_anuncio=$1 AND id_usuario=$2 FOR UPDATE",
        [idAnuncio, idUsuario]
      );
      if (!registro.rows[0]) throw new NotFoundException("O anúncio não foi encontrado.");
      if (registro.rows[0].status !== "ATIVO") throw new ConflictException("Somente um anúncio ativo pode ser encerrado.");
      await conexao.query(
        "UPDATE public.anuncios SET status='ENCERRADO', encerrado_em=CURRENT_TIMESTAMP, motivo_encerramento='ENCERRAMENTO_USUARIO', atualizado_em=CURRENT_TIMESTAMP WHERE id_anuncio=$1",
        [idAnuncio]
      );
      await conexao.query(
        "INSERT INTO public.anuncios_status_historico (id_anuncio,status_anterior,status_novo,acao,origem,id_usuario_responsavel) VALUES ($1,'ATIVO','ENCERRADO','ENCERRAMENTO_USUARIO','USUARIO',$2)",
        [idAnuncio, idUsuario]
      );
      return this.obterDoUsuarioComConexao(conexao, idUsuario, idAnuncio);
    });
  }

  async renovar(idUsuario: string, idAnuncio: string) {
    this.validarId(idAnuncio);
    await this.encerrarVencidos();
    return this.transacionar(async (conexao) => {
      await this.exigirUsuarioAtivo(conexao, idUsuario);
      const fonte = await conexao.query<{
        tipo_anuncio: TipoAnuncio; abrangencia: Abrangencia; id_cidade: string | null; categoria: string; titulo: string; descricao: string;
        preco_modo: "PRECO" | "A_COMBINAR" | null; preco: string | null; aceite_responsabilidade_contato: boolean; aceite_condicoes_venda: boolean;
        expira_em: Date; encerrado_em: Date; prazo_vigencia_dias: number; motivo_encerramento: string | null; renovado_para_id: string | null;
      }>(
        "SELECT tipo_anuncio, abrangencia, id_cidade::text, categoria, titulo, descricao, preco_modo, preco::text, aceite_responsabilidade_contato, aceite_condicoes_venda, expira_em, encerrado_em, prazo_vigencia_dias, motivo_encerramento, renovado_para_id::text FROM public.anuncios WHERE id_anuncio=$1 AND id_usuario=$2 AND status='ENCERRADO' FOR UPDATE",
        [idAnuncio, idUsuario]
      );
      const anterior = fonte.rows[0];
      if (!anterior) throw new NotFoundException("O anúncio encerrado não foi encontrado.");
      if (anterior.renovado_para_id) throw new ConflictException("Este anúncio já foi renovado.");
      const diasRestantes = anterior.motivo_encerramento === "PRAZO"
        ? anterior.prazo_vigencia_dias
        : Math.ceil((anterior.expira_em.getTime() - anterior.encerrado_em.getTime()) / 86400000);
      if (!Number.isSafeInteger(diasRestantes) || diasRestantes < 1) throw new ConflictException("Este anúncio não possui prazo disponível para renovação.");
      const especificacao = ESPECIFICACOES[[anterior.tipo_anuncio, anterior.abrangencia, anterior.categoria].join("|")];
      const novo = await conexao.query<{ id_anuncio: string }>(
        "INSERT INTO public.anuncios (id_usuario,tipo_anuncio,abrangencia,id_cidade,categoria,titulo,descricao,preco_modo,preco,status,aceite_responsabilidade_contato,aceite_condicoes_venda,publicado_em,expira_em,prazo_vigencia_dias) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'ATIVO',$10,$11,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP + make_interval(days => $12::integer),$13::smallint) RETURNING id_anuncio::text",
        [idUsuario, anterior.tipo_anuncio, anterior.abrangencia, anterior.id_cidade, anterior.categoria, anterior.titulo, anterior.descricao, anterior.preco_modo, anterior.preco, anterior.aceite_responsabilidade_contato, anterior.aceite_condicoes_venda, diasRestantes, diasRestantes]
      );
      const idNovo = novo.rows[0].id_anuncio;
      const campos = Object.entries(especificacao.campos);
      const colunas = campos.map(([, campo]) => campo.coluna);
      const detalheAntigo = await conexao.query("SELECT " + colunas.join(",") + " FROM public." + especificacao.tabela + " WHERE id_anuncio=$1", [idAnuncio]);
      if (!detalheAntigo.rows[0]) throw new ConflictException("Não foi possível localizar os detalhes do anúncio original.");
      const detalhes = Object.fromEntries(campos.map(([chave, campo]) => [chave, detalheAntigo.rows[0][campo.coluna] ?? null])) as Record<string, string | string[] | null>;
      await this.gravarDetalhes(conexao, idNovo, especificacao, detalhes);
      await conexao.query("INSERT INTO public.anuncios_redes_sociais (id_anuncio,plataforma,endereco_perfil) SELECT $1,plataforma,endereco_perfil FROM public.anuncios_redes_sociais WHERE id_anuncio=$2", [idNovo, idAnuncio]);
      const imagem = await conexao.query<{ nome_arquivo: string; tipo_mime: string; tamanho_bytes: number; hash_sha256: string; conteudo: Buffer; ordem: number }>(
        "SELECT nome_arquivo,tipo_mime,tamanho_bytes,hash_sha256,conteudo,ordem FROM public.anuncios_imagens WHERE id_anuncio=$1 ORDER BY ordem",
        [idAnuncio]
      );
      for (const arquivo of imagem.rows) {
        await conexao.query("INSERT INTO public.anuncios_imagens (id_anuncio,nome_arquivo,tipo_mime,tamanho_bytes,hash_sha256,conteudo,ordem) VALUES ($1,$2,$3,$4,$5,$6,$7)", [idNovo, arquivo.nome_arquivo, arquivo.tipo_mime, arquivo.tamanho_bytes, arquivo.hash_sha256, arquivo.conteudo, arquivo.ordem]);
      }
      if (imagem.rowCount) await conexao.query("UPDATE public.anuncios SET imagem_url=$2 WHERE id_anuncio=$1", [idNovo, "/api/anuncios/" + idNovo + "/imagem"]);
      await conexao.query("UPDATE public.anuncios SET renovado_para_id=$2, atualizado_em=CURRENT_TIMESTAMP WHERE id_anuncio=$1", [idAnuncio, idNovo]);
      await conexao.query("INSERT INTO public.anuncios_status_historico (id_anuncio,status_anterior,status_novo,acao,origem,id_usuario_responsavel) VALUES ($1,'ENCERRADO','ENCERRADO','RENOVACAO_GERADA','USUARIO',$2)", [idAnuncio, idUsuario]);
      await conexao.query("INSERT INTO public.anuncios_status_historico (id_anuncio,status_anterior,status_novo,acao,origem,id_usuario_responsavel) VALUES ($1,NULL,'ATIVO','RENOVACAO','USUARIO',$2)", [idNovo, idUsuario]);
      return this.obterDoUsuarioComConexao(conexao, idUsuario, idNovo);
    });
  }

  async obterImagem(idAnuncio: string, idUsuario?: string) {
    this.validarId(idAnuncio);
    await this.encerrarVencidos();
    const resultado = await this.banco.consultar<{ nome_arquivo: string; tipo_mime: string; conteudo: Buffer }>(
      "SELECT i.nome_arquivo, i.tipo_mime, i.conteudo FROM public.anuncios_imagens i JOIN public.anuncios a ON a.id_anuncio=i.id_anuncio WHERE a.id_anuncio=$1 AND (($2::bigint IS NOT NULL AND a.id_usuario=$2) OR ($2::bigint IS NULL AND a.status='ATIVO')) ORDER BY i.ordem LIMIT 1",
      [idAnuncio, idUsuario ?? null]
    );
    const imagem = resultado.rows[0];
    if (!imagem) throw new NotFoundException("Imagem não encontrada.");
    return { nomeArquivo: imagem.nome_arquivo, tipoMime: imagem.tipo_mime, conteudo: imagem.conteudo };
  }

  private async prepararDados(dados: SalvarAnuncioDto) {
    const especificacao = ESPECIFICACOES[[dados.tipoAnuncio, dados.abrangencia, dados.categoria.trim()].join("|")];
    if (!especificacao) throw new BadRequestException("A categoria não corresponde ao tipo e à abrangência selecionados.");
    if (dados.abrangencia === "Cidade" && dados.tipoAnuncio === "sale") throw new BadRequestException("Anúncios de venda de equipamentos usam abrangência Brasil.");
    if (!dados.titulo.trim() || !dados.descricao.trim()) throw new BadRequestException("Título e descrição são obrigatórios.");
    if (!dados.aceiteResponsabilidadeContato) throw new BadRequestException("Confirme a responsabilidade pelos dados de contato.");
    if (dados.tipoAnuncio === "sale" && !dados.aceiteCondicoesVenda) throw new BadRequestException("Confirme as condições da venda.");
    if ((dados.precoModo || dados.preco) && !CATEGORIAS_COM_PRECO.has([dados.tipoAnuncio, dados.abrangencia, dados.categoria.trim()].join("|"))) throw new BadRequestException("Esta categoria não permite informar preço.");
    if (dados.preco && !dados.precoModo) throw new BadRequestException("Selecione como o preço será informado.");
    if (dados.precoModo === "PRECO" && !dados.preco) throw new BadRequestException("Informe o preço selecionado.");
    if (dados.precoModo === "A_COMBINAR" && dados.preco) throw new BadRequestException("Remova o valor ou selecione preço informado.");
    if (dados.preco && Number(dados.preco) > 99999999.99) throw new BadRequestException("O valor informado excede o limite permitido.");

    const detalhes = this.validarDetalhes(especificacao, dados.detalhes ?? {});
    if (dados.tipoAnuncio === "sale" && typeof detalhes.condicaoProduto !== "string") {
      throw new BadRequestException("Selecione a condição do produto.");
    }
    const redes = (dados.redesSociais ?? []).map((rede) => ({ plataforma: rede.plataforma, endereco: rede.endereco.trim() }));
    if (redes.some((rede) => !rede.endereco)) throw new BadRequestException("Informe o endereço de cada rede social adicionada.");
    if (new Set(redes.map((rede) => rede.plataforma)).size !== redes.length) throw new BadRequestException("Cada plataforma pode ser adicionada apenas uma vez.");
    const imagem = this.lerImagem(dados.imagemDataUrl);
    return { especificacao, detalhes, redes, imagem, preco: dados.precoModo === "PRECO" ? dados.preco : null };
  }

  private validarDetalhes(especificacao: EspecificacaoCategoria, valores: Record<string, unknown>): Record<string, string | string[] | null> {
    const desconhecidos = Object.keys(valores).filter((chave) => !especificacao.campos[chave]);
    if (desconhecidos.length) throw new BadRequestException("Há detalhes que não pertencem à categoria selecionada: " + desconhecidos.join(", "));
    const resultado: Record<string, string | string[] | null> = {};
    for (const [chave, campo] of Object.entries(especificacao.campos)) {
      const valor = valores[chave];
      if (valor === undefined || valor === null || valor === "") { resultado[chave] = null; continue; }
      if (campo.tipo === "lista") {
        if (!Array.isArray(valor) || valor.length > (campo.max ?? 50) || valor.some((item) => typeof item !== "string" || !item.trim() || item.length > 100)) {
          throw new BadRequestException("O campo " + chave + " deve conter uma lista válida de opções.");
        }
        resultado[chave] = [...new Set((valor as string[]).map((item) => item.trim()))];
      } else {
        if (typeof valor !== "string") throw new BadRequestException("O campo " + chave + " é inválido.");
        const texto = valor.trim();
        if (texto.length > (campo.max ?? 100)) throw new BadRequestException("O campo " + chave + " excede o limite permitido.");
        if (campo.valores && !campo.valores.includes(texto)) throw new BadRequestException("A opção selecionada para " + chave + " é inválida.");
        if (campo.tipo === "horario" && !/^([01]\d|2[0-3]):[0-5]\d$/.test(texto)) throw new BadRequestException("Informe o horário no formato HH:MM.");
        resultado[chave] = texto;
      }
    }
    return resultado;
  }

  private lerImagem(dataUrl?: string): ImagemAnuncio | null {
    if (!dataUrl) return null;
    const correspondencia = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl);
    if (!correspondencia || correspondencia[2].length % 4 !== 0) throw new BadRequestException("A imagem precisa ser PNG, JPEG ou WebP válida.");
    const conteudo = Buffer.from(correspondencia[2], "base64");
    if (!conteudo.length || conteudo.length > 1048576) throw new BadRequestException("A imagem deve ter no máximo 1 MiB.");
    const tipoMime = correspondencia[1];
    const extensao = tipoMime === "image/jpeg" ? "jpg" : tipoMime.split("/")[1];
    return {
      nomeArquivo: "anuncio." + extensao,
      tipoMime,
      tamanhoBytes: conteudo.length,
      hash: createHash("sha256").update(conteudo).digest("hex"),
      conteudo
    };
  }

  private async validarCidade(dados: SalvarAnuncioDto): Promise<CidadeValidada | null> {
    if (dados.abrangencia === "Brasil") {
      if (dados.siglaUf || dados.codigoIbgeCidade) throw new BadRequestException("Anúncio Brasil não deve informar cidade.");
      return null;
    }
    if (!dados.siglaUf || !dados.codigoIbgeCidade) throw new BadRequestException("Selecione o estado e uma cidade validada.");
    const existente = await this.banco.consultar<{ idCidade: string; codigoIbge: string; nomeCidade: string }>(
      'SELECT c.id_cidade::text AS "idCidade", c.codigo_ibge AS "codigoIbge", c.nome_cidade AS "nomeCidade" FROM public.cidades c WHERE c.sigla_uf=$1 AND c.codigo_ibge=$2 AND c.ativo=true',
      [dados.siglaUf, dados.codigoIbgeCidade]
    );
    if (existente.rows[0]) return { siglaUf: dados.siglaUf, codigoIbge: existente.rows[0].codigoIbge, nomeCidade: existente.rows[0].nomeCidade, idCidade: existente.rows[0].idCidade };
    const uf = await this.banco.consultar<{ codigoIbgeUf: string }>("SELECT codigo_ibge_uf AS \"codigoIbgeUf\" FROM public.ufs WHERE sigla_uf=$1", [dados.siglaUf]);
    if (!uf.rows[0]) throw new BadRequestException("Selecione uma UF cadastrada.");
    try {
      const resposta = await fetch("https://servicodados.ibge.gov.br/api/v1/localidades/estados/" + uf.rows[0].codigoIbgeUf + "/municipios", { signal: AbortSignal.timeout(10000) });
      if (!resposta.ok) throw new Error("IBGE indisponível");
      const municipios = await resposta.json() as { id: number; nome: string }[];
      const municipio = municipios.find((item) => String(item.id).padStart(7, "0") === dados.codigoIbgeCidade);
      if (!municipio) throw new BadRequestException("A cidade não pertence à UF selecionada ou não foi validada pelo IBGE.");
      return { siglaUf: dados.siglaUf, codigoIbge: dados.codigoIbgeCidade, nomeCidade: municipio.nome };
    } catch (erro) {
      if (erro instanceof BadRequestException) throw erro;
      throw new ServiceUnavailableException("Não foi possível validar a cidade no IBGE agora. Tente novamente.");
    }
  }

  private async persistirCidade(conexao: PoolClient, cidade: CidadeValidada | null): Promise<string | null> {
    if (!cidade) return null;
    const gravada = await conexao.query<{ id_cidade: string }>(
      "INSERT INTO public.cidades (codigo_ibge,nome_cidade,sigla_uf,capital,origem,ativo) VALUES ($1,$2,$3,false,'api_ibge',true) ON CONFLICT (codigo_ibge,sigla_uf) DO UPDATE SET ativo=true RETURNING id_cidade::text",
      [cidade.codigoIbge, cidade.nomeCidade, cidade.siglaUf]
    );
    return gravada.rows[0].id_cidade;
  }

  private async gravarDetalhes(conexao: PoolClient, idAnuncio: string, especificacao: EspecificacaoCategoria, detalhes: Record<string, string | string[] | null>) {
    const campos = Object.entries(especificacao.campos);
    const colunas = campos.map(([, campo]) => campo.coluna);
    const valores: unknown[] = [idAnuncio];
    const parametros = campos.map(([chave, campo], indice) => {
      const valor = detalhes[chave] ?? null;
      valores.push(campo.tipo === "lista" && valor !== null ? JSON.stringify(valor) : valor);
      return `$${indice + 2}` + (campo.tipo === "lista" ? "::jsonb" : "");
    });
    const atualizacoes = colunas.map((coluna) => `${coluna}=EXCLUDED.${coluna}`).join(", ");
    await conexao.query(
      `INSERT INTO public.${especificacao.tabela} (id_anuncio,${colunas.join(",")}) VALUES ($1,${parametros.join(",")}) ON CONFLICT (id_anuncio) DO UPDATE SET ${atualizacoes}`,
      valores
    );
  }

  private async gravarRedes(conexao: PoolClient, idAnuncio: string, redes: { plataforma: string; endereco: string }[]) {
    for (const rede of redes) {
      await conexao.query("INSERT INTO public.anuncios_redes_sociais (id_anuncio,plataforma,endereco_perfil) VALUES ($1,$2,$3)", [idAnuncio, rede.plataforma, rede.endereco]);
    }
  }

  private async gravarImagem(conexao: PoolClient, idAnuncio: string, imagem: ImagemAnuncio) {
    await conexao.query(
      "INSERT INTO public.anuncios_imagens (id_anuncio,nome_arquivo,tipo_mime,tamanho_bytes,hash_sha256,conteudo,ordem) VALUES ($1,$2,$3,$4,$5,$6,1)",
      [idAnuncio, imagem.nomeArquivo, imagem.tipoMime, imagem.tamanhoBytes, imagem.hash, imagem.conteudo]
    );
    const imagemUrl = "/api/anuncios/" + idAnuncio + "/imagem";
    await conexao.query("UPDATE public.anuncios SET imagem_url=$2 WHERE id_anuncio=$1", [idAnuncio, imagemUrl]);
  }

  private async obterDoUsuarioComConexao(conexao: PoolClient, idUsuario: string, idAnuncio: string) {
    const principal = await conexao.query<RegistroAnuncio>(
      'SELECT a.id_anuncio::text AS id, a.tipo_anuncio AS "tipoAnuncio", a.abrangencia, a.id_cidade::text AS "idCidade", c.codigo_ibge AS "codigoIbgeCidade", c.sigla_uf AS "siglaUf", c.nome_cidade AS cidade, a.categoria, a.titulo, a.descricao, a.preco_modo AS "precoModo", a.preco::text, a.imagem_url AS "imagemUrl", a.status, a.aceite_responsabilidade_contato AS "aceiteResponsabilidadeContato", a.aceite_condicoes_venda AS "aceiteCondicoesVenda", a.criado_em AS "criadoEm", a.atualizado_em AS "atualizadoEm", a.publicado_em AS "publicadoEm", a.expira_em AS "expiraEm", a.prazo_vigencia_dias AS "prazoVigenciaDias", a.renovado_para_id::text AS "renovadoParaId" FROM public.anuncios a LEFT JOIN public.cidades c ON c.id_cidade=a.id_cidade WHERE a.id_anuncio=$1 AND a.id_usuario=$2',
      [idAnuncio, idUsuario]
    );
    const anuncio = principal.rows[0];
    if (!anuncio) throw new NotFoundException("O anúncio não foi encontrado.");
    const especificacao = ESPECIFICACOES[[anuncio.tipoAnuncio, anuncio.abrangencia, anuncio.categoria].join("|")];
    const campos = Object.entries(especificacao.campos);
    const detalheCols = campos.length ? ", " + campos.map(([chave, campo]) => `${campo.coluna} AS "${chave}"`).join(", ") : "";
    const detalhe = await conexao.query(
      `SELECT ${campos.length ? "id_anuncio" : "id_anuncio"}${detalheCols} FROM public.${especificacao.tabela} WHERE id_anuncio=$1`,
      [idAnuncio]
    );
    const redes = await conexao.query<{ plataforma: string; endereco: string }>(
      "SELECT plataforma, endereco_perfil AS endereco FROM public.anuncios_redes_sociais WHERE id_anuncio=$1 ORDER BY id_anuncio_rede",
      [idAnuncio]
    );
    const imagem = await conexao.query<{ tipo_mime: string; conteudo: Buffer }>(
      "SELECT tipo_mime,conteudo FROM public.anuncios_imagens WHERE id_anuncio=$1 ORDER BY ordem LIMIT 1",
      [idAnuncio]
    );
    const dadosDetalhe = detalhe.rows[0] ? Object.fromEntries(campos.map(([chave]) => [chave, detalhe.rows[0][chave] ?? null])) : {};
    const imagemDataUrl = imagem.rows[0] ? `data:${imagem.rows[0].tipo_mime};base64,${imagem.rows[0].conteudo.toString("base64")}` : null;
    return { ...anuncio, detalhes: dadosDetalhe, redesSociais: redes.rows, imagemDataUrl };
  }

  private async encerrarVencidos() {
    await this.banco.consultar(
      "WITH expirados AS (UPDATE public.anuncios SET status='ENCERRADO', encerrado_em=expira_em, motivo_encerramento='PRAZO', atualizado_em=CURRENT_TIMESTAMP WHERE status='ATIVO' AND expira_em <= CURRENT_TIMESTAMP RETURNING id_anuncio, encerrado_em) INSERT INTO public.anuncios_status_historico (id_anuncio,status_anterior,status_novo,acao,origem,id_usuario_responsavel,criado_em) SELECT id_anuncio,'ATIVO','ENCERRADO','ENCERRAMENTO_POR_PRAZO','SISTEMA',NULL,encerrado_em FROM expirados"
    );
  }

  private async exigirUsuarioAtivo(conexao: PoolClient, idUsuario: string) {
    const usuario = await conexao.query("SELECT 1 FROM public.usuarios WHERE id_usuario=$1 AND ativo=true", [idUsuario]);
    if (!usuario.rowCount) throw new UnauthorizedException("Sua sessão expirou. Entre novamente.");
  }

  private async exigirUsuarioAtivoForaTransacao(idUsuario: string) {
    const usuario = await this.banco.consultar("SELECT 1 FROM public.usuarios WHERE id_usuario=$1 AND ativo=true", [idUsuario]);
    if (!usuario.rowCount) throw new UnauthorizedException("Sua sessão expirou. Entre novamente.");
  }

  private numeroPaginacao(valor: string | undefined, padrao: number, maximo: number) {
    if (valor === undefined) return padrao;
    if (!/^\d+$/.test(valor)) throw new BadRequestException("Parâmetro de paginação inválido.");
    const numero = Number(valor);
    if (!Number.isSafeInteger(numero) || numero < 1 || numero > maximo) throw new BadRequestException("Parâmetro de paginação fora do limite.");
    return numero;
  }

  private validarId(id: string) {
    if (!/^\d{1,19}$/.test(id)) throw new BadRequestException("Identificador de anúncio inválido.");
  }

  private async transacionar<T>(operacao: (conexao: PoolClient) => Promise<T>): Promise<T> {
    const conexao = await this.banco.obterConexao();
    try {
      await conexao.query("BEGIN");
      const resultado = await operacao(conexao);
      await conexao.query("COMMIT");
      return resultado;
    } catch (erro) {
      await conexao.query("ROLLBACK");
      throw erro;
    } finally {
      conexao.release();
    }
  }
}
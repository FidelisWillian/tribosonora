import { BadRequestException, ConflictException, ForbiddenException, Inject, Injectable, NotFoundException, ServiceUnavailableException, UnauthorizedException } from "@nestjs/common";
import { compare, hash } from "bcryptjs";
import { BancoDados } from "../../database/databaseConnection";
import { SessaoServico } from "../autenticacao/sessionService";
import { AtualizarPerfilUsuarioDto, IncluirCidadePerfilDto } from "./dto/updateUserProfileDto";

type MunicipioIbge = { id: number; nome: string };
type PerfilBanco = {
  idUsuario: string;
  nomeCompleto: string;
  nomeUsuario: string;
  email: string;
  telefone: string | null;
  siglaUf: string;
  codigoIbgeCidade: string;
  nomeCidade: string;
  codigoAvatar: string;
  apresentacaoPublica: string;
  estilosMusicais: string[];
  senhaHash?: string;
};

const estilosPermitidos = ["MPB", "Pop", "Rock", "Sertanejo", "Samba/Pagode", "Forró", "Blues", "Eletrônica", "Gospel", "Reggae", "Jazz", "Outro"];

@Injectable()
export class PerfilUsuarioServico {
  constructor(
    @Inject(BancoDados) private readonly banco: BancoDados,
    @Inject(SessaoServico) private readonly sessao: SessaoServico
  ) {}


  
  async obterTotalUsuarios(autorizacao?: string): Promise<{ totalUsuarios: number }> {
    const idUsuario = this.sessao.obterIdUsuario(autorizacao);
    const administrador = await this.banco.consultar<{ administrador: boolean; ativo: boolean }>(
      "SELECT administrador, ativo FROM public.usuarios WHERE id_usuario = $1",
      [idUsuario]
    );
    if (!administrador.rowCount || !administrador.rows[0].ativo) throw new UnauthorizedException("Sua sessão expirou. Entre novamente.");
    if (!administrador.rows[0].administrador) throw new ForbiddenException("Acesso restrito a administradores.");

    const resultado = await this.banco.consultar<{ totalUsuarios: string }>(
      'SELECT COUNT(*) AS "totalUsuarios" FROM public.usuarios where administrador = false'
    );
    return { totalUsuarios: Number(resultado.rows[0].totalUsuarios) };
  }


  async obterPerfil(id: string, autorizacao?: string): Promise<PerfilBanco> {
    await this.validarProprietario(id, autorizacao);
    const resultado = await this.banco.consultar<PerfilBanco>(
      `SELECT u.id_usuario AS "idUsuario", u.nome_completo AS "nomeCompleto",
         u.nome_usuario AS "nomeUsuario", u.email, u.telefone,
         c.sigla_uf AS "siglaUf", c.codigo_ibge AS "codigoIbgeCidade", c.nome_cidade AS "nomeCidade",
         a.codigo_avatar AS "codigoAvatar", u.apresentacao_publica AS "apresentacaoPublica",
         u.estilos_musicais AS "estilosMusicais"
       FROM public.usuarios u
       JOIN public.cidades c ON c.id_cidade = u.id_cidade
       JOIN public.avatares a ON a.id_avatar = u.id_avatar
       WHERE u.id_usuario = $1 LIMIT 1`,
      [id]
    );
    if (!resultado.rowCount) throw new NotFoundException("Não encontramos esse perfil.");
    return resultado.rows[0];
  }

  async validarCidadePerfil(
    id: string,
    dados: IncluirCidadePerfilDto,
    autorizacao?: string
  ): Promise<{ codigoIbge: string; nomeCidade: string; jaExistia: boolean }> {
    await this.validarProprietario(id, autorizacao);
    const municipio = await this.buscarMunicipioPorNome(dados.siglaUf, dados.nomeCidade.trim());
    const codigoIbge = String(municipio.id).padStart(7, "0");
    const existente = await this.banco.consultar(
      "SELECT 1 FROM public.cidades WHERE codigo_ibge = $1 AND sigla_uf = $2 LIMIT 1",
      [codigoIbge, dados.siglaUf]
    );
    return { codigoIbge, nomeCidade: municipio.nome, jaExistia: Boolean(existente.rowCount) };
  }

  async atualizarPerfil(
    id: string,
    dados: AtualizarPerfilUsuarioDto,
    autorizacao?: string
  ): Promise<{ mensagem: string; perfil: Omit<PerfilBanco, "senhaHash"> }> {
    await this.validarProprietario(id, autorizacao);
    const nomeCompleto = dados.nomeCompleto.trim();
    const email = dados.email.trim().toLowerCase();
    const estilosMusicais = [...new Set(dados.estilosMusicais.map((estilo) => estilo.trim()).filter(Boolean))];
    if (estilosMusicais.some((estilo) => !estilosPermitidos.includes(estilo))) {
      throw new BadRequestException("Selecione somente os estilos musicais disponíveis.");
    }
    if (dados.novaSenha && dados.novaSenha !== dados.confirmarSenha) {
      throw new BadRequestException("A nova senha e a confirmação precisam ser iguais.");
    }
    if ((dados.novaSenha || dados.confirmarSenha) && !dados.senhaAtual) {
      throw new BadRequestException("Informe sua senha atual para criar uma nova senha.");
    }
    if (dados.senhaAtual && !dados.novaSenha) {
      throw new BadRequestException("Informe e confirme a nova senha para alterar sua senha.");
    }

    const usuario = await this.banco.consultar<{ senhaHash: string }>(
      "SELECT senha_hash AS \"senhaHash\" FROM public.usuarios WHERE id_usuario = $1",
      [id]
    );
    if (!usuario.rowCount) throw new NotFoundException("Não encontramos esse perfil.");

    const emailExistente = await this.banco.consultar(
      "SELECT 1 FROM public.usuarios WHERE id_usuario <> $1 AND lower(btrim(email)) = $2 LIMIT 1",
      [id, email]
    );
    if (emailExistente.rowCount) throw new ConflictException("Esse e-mail já está associado a outra conta.");

    const municipio = await this.buscarMunicipio(dados.siglaUf, dados.codigoIbgeCidade);
    const avatar = await this.banco.consultar(
      "SELECT id_avatar FROM public.avatares WHERE codigo_avatar = $1 AND ativo = true",
      [dados.codigoAvatar]
    );
    if (!avatar.rowCount) throw new BadRequestException("Selecione um avatar válido.");

    let senhaHashNova: string | null = null;
    if (dados.novaSenha) {
      if (!(await compare(dados.senhaAtual!, usuario.rows[0].senhaHash))) {
        throw new BadRequestException("A senha atual não confere.");
      }
      senhaHashNova = await hash(dados.novaSenha, 12);
    }

    const conexao = await this.banco.obterConexao();
    try {
      await conexao.query("BEGIN");
      const cidade = await conexao.query<{ id_cidade: string }>(
        `INSERT INTO public.cidades (codigo_ibge, nome_cidade, sigla_uf, capital, origem)
         VALUES ($1,$2,$3,false,'api_ibge')
         ON CONFLICT (codigo_ibge, sigla_uf) DO UPDATE SET ativo = true
         RETURNING id_cidade`,
        [dados.codigoIbgeCidade, municipio.nome, dados.siglaUf]
      );
      await conexao.query(
        `UPDATE public.usuarios SET nome_completo = $1, email = $2, telefone = $3,
         id_cidade = $4, id_avatar = $5, apresentacao_publica = $6, estilos_musicais = $7,
         senha_hash = COALESCE($8, senha_hash), atualizado_em = CURRENT_TIMESTAMP
         WHERE id_usuario = $9`,
        [nomeCompleto, email, dados.telefone?.trim() || null, cidade.rows[0].id_cidade,
          avatar.rows[0].id_avatar, dados.apresentacaoPublica?.trim() || "", estilosMusicais,
          senhaHashNova, id]
      );
      await conexao.query("COMMIT");
    } catch (erro) {
      await conexao.query("ROLLBACK");
      if ((erro as { code?: string }).code === "23505") {
        throw new ConflictException("Já existe uma conta usando esse e-mail.");
      }
      throw erro;
    } finally {
      conexao.release();
    }

    const perfil = await this.obterPerfil(id, autorizacao);
    return { mensagem: "As alterações do perfil foram salvas.", perfil };
  }

  async desativarConta(id: string, autorizacao?: string): Promise<{ mensagem: string; desativadoEm: string }> {
    await this.validarProprietario(id, autorizacao);
    const resultado = await this.banco.consultar<{ desativadoEm: string }>(
      `UPDATE public.usuarios
       SET ativo = false, desativado_em = CURRENT_TIMESTAMP, atualizado_em = CURRENT_TIMESTAMP
       WHERE id_usuario = $1 AND administrador = false AND ativo = true
       RETURNING desativado_em AS "desativadoEm"`,
      [id]
    );
    if (!resultado.rowCount) throw new ConflictException("Esta conta não pode ser desativada nesta tela.");
    return { mensagem: "Conta desativada.", desativadoEm: resultado.rows[0].desativadoEm };
  }

  private async validarProprietario(id: string, autorizacao?: string): Promise<void> {
    if (!/^\d+$/.test(id)) throw new BadRequestException("Identificador de usuário inválido.");
    if (this.sessao.obterIdUsuario(autorizacao) !== id) {
      throw new ConflictException("A sessão não corresponde a este perfil.");
    }
    const usuario = await this.banco.consultar<{ ativo: boolean }>(
      "SELECT ativo FROM public.usuarios WHERE id_usuario = $1",
      [id]
    );
    if (!usuario.rowCount || !usuario.rows[0].ativo) throw new UnauthorizedException("Sua sessão expirou. Entre novamente.");
  }

  private async buscarMunicipio(sigla: string, codigoIbge: string): Promise<MunicipioIbge> {
    const municipios = await this.buscarMunicipiosIbge(sigla);
    const escolhido = municipios.find((item) => String(item.id).padStart(7, "0") === codigoIbge);
    if (!escolhido) throw new BadRequestException("Selecione uma cidade do IBGE correspondente ao estado.");
    return escolhido;
  }

  private async buscarMunicipioPorNome(sigla: string, nomeCidade: string): Promise<MunicipioIbge> {
    const nomeNormalizado = this.normalizarNomeCidade(nomeCidade);
    if (!nomeNormalizado) throw new BadRequestException("Informe o nome de uma cidade.");
    const municipios = await this.buscarMunicipiosIbge(sigla);
    const escolhido = municipios.find((item) => this.normalizarNomeCidade(item.nome) === nomeNormalizado);
    if (!escolhido) throw new BadRequestException("A cidade informada não foi encontrada no IBGE para o estado selecionado.");
    return escolhido;
  }

  private normalizarNomeCidade(nome: string): string {
    return nome.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
  }

  private async buscarMunicipiosIbge(sigla: string): Promise<MunicipioIbge[]> {
    const uf = await this.banco.consultar<{ codigoIbgeUf: string }>(
      "SELECT codigo_ibge_uf AS \"codigoIbgeUf\" FROM public.ufs WHERE sigla_uf = $1",
      [sigla]
    );
    if (!uf.rowCount) throw new BadRequestException("Selecione um estado válido.");
    try {
      const resposta = await fetch(
        `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf.rows[0].codigoIbgeUf}/municipios`,
        { signal: AbortSignal.timeout(10000) }
      );
      if (!resposta.ok) throw new Error("IBGE indisponível");
      return await resposta.json() as MunicipioIbge[];
    } catch (erro) {
      if (erro instanceof BadRequestException) throw erro;
      throw new ServiceUnavailableException("Não foi possível validar a cidade no IBGE agora. Tente novamente.");
    }
  }
}


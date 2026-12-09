import { BadRequestException, ConflictException, Inject, Injectable, ServiceUnavailableException } from "@nestjs/common";
import { randomInt } from "node:crypto";
import { hash } from "bcryptjs";
import { BancoDados } from "../../database/databaseConnection";
import { CadastroUsuarioDto } from "./dto/userRegistrationDto";
import { ClavesServico } from "../claves/clavesService";
import { IndicacoesServico } from "../indicacoes/indicationsService";

type MunicipioIbge = { id: number; nome: string };
type CidadeIbge = { codigoIbge: string; nomeCidade: string };

@Injectable()
export class CadastroUsuarioServico {
  constructor(
    @Inject(BancoDados) private readonly banco: BancoDados,
    @Inject(ClavesServico) private readonly claves: ClavesServico,
    @Inject(IndicacoesServico) private readonly indicacoes: IndicacoesServico
  ) {}

  async listarUfs(): Promise<{ siglaUf: string; nomeUf: string }[]> {
    const resultado = await this.banco.consultar<{ siglaUf: string; nomeUf: string }>(
      "SELECT sigla_uf AS \"siglaUf\", nome_uf AS \"nomeUf\" FROM public.ufs ORDER BY nome_uf"
    );
    return resultado.rows;
  }

  async listarCidadesCadastradas(sigla: string): Promise<CidadeIbge[]> {
    const resultado = await this.banco.consultar<CidadeIbge>(
      "SELECT codigo_ibge AS \"codigoIbge\", nome_cidade AS \"nomeCidade\" FROM public.cidades WHERE sigla_uf = $1 AND ativo = true ORDER BY capital DESC, nome_cidade",
      [sigla.toUpperCase()]
    );
    return resultado.rows;
  }

  async listarCidadesDoIbge(sigla: string): Promise<CidadeIbge[]> {
    const municipios = await this.buscarMunicipiosIbge(sigla);
    return municipios.map((municipio) => ({
      codigoIbge: String(municipio.id).padStart(7, "0"),
      nomeCidade: municipio.nome
    }));
  }
  async criarUsuario(dados: CadastroUsuarioDto) {
    if (dados.senha !== dados.confirmarSenha) {
      throw new BadRequestException("A senha e a confirmação precisam ser iguais.");
    }

    const siglaUf = dados.siglaUf.toUpperCase();
    const nomeUsuario = dados.nomeUsuario.trim();
    const email = dados.email.trim().toLowerCase();
    const existente = await this.banco.consultar(
      "SELECT 1 FROM public.usuarios WHERE lower(btrim(nome_usuario)) = lower(btrim($1)) OR lower(btrim(email)) = lower(btrim($2)) LIMIT 1",
      [nomeUsuario, email]
    );
    if (existente.rowCount) {
      throw new ConflictException("E-mail ou nome de usuário já cadastrado.");
    }

    const municipios = await this.buscarMunicipiosIbge(siglaUf);
    const cidadeSelecionada = municipios.find(
      (municipio) => String(municipio.id).padStart(7, "0") === dados.codigoIbgeCidade
    );
    if (!cidadeSelecionada) {
      throw new BadRequestException("Selecione uma cidade retornada pelo IBGE para o estado escolhido.");
    }

    const avatar = await this.banco.consultar(
      "SELECT id_avatar FROM public.avatares WHERE codigo_avatar = $1 AND ativo = true",
      [dados.codigoAvatar]
    );
    if (!avatar.rowCount) {
      throw new BadRequestException("Selecione um avatar válido.");
    }

    const senhaHash = await hash(dados.senha, 12);
    for (let tentativa = 0; tentativa < 5; tentativa++) {
      const conexao = await this.banco.obterConexao();
      try {
        await conexao.query("BEGIN");
        const cidade = await conexao.query<{ id_cidade: string }>(
          "INSERT INTO public.cidades (codigo_ibge, nome_cidade, sigla_uf, capital, origem) VALUES ($1,$2,$3,false,'api_ibge') ON CONFLICT (codigo_ibge, sigla_uf) DO UPDATE SET ativo = true RETURNING id_cidade",
          [String(cidadeSelecionada.id).padStart(7, "0"), cidadeSelecionada.nome, siglaUf]
        );
        const novo = await conexao.query(
          "INSERT INTO public.usuarios (nome_completo, nome_usuario, email, telefone, senha_hash, email_confirmado, codigo_usuario, id_cidade, id_avatar) VALUES ($1,$2,$3,$4,$5,false,$6,$7,$8) RETURNING id_usuario AS \"idUsuario\", codigo_usuario AS \"codigoUsuario\", email_confirmado AS \"emailConfirmado\"",
          [dados.nomeCompleto.trim(), nomeUsuario, email, dados.telefone?.trim() || null, senhaHash, this.gerarCodigoUsuario(), cidade.rows[0].id_cidade, avatar.rows[0].id_avatar]
        );
        const idNovoUsuario = novo.rows[0].idUsuario;
        await this.claves.criarCarteira(conexao, idNovoUsuario);
        await this.indicacoes.processarCadastro(conexao, idNovoUsuario, dados.codigoConvite);
        await conexao.query("COMMIT");
        const mensagem = dados.codigoConvite?.trim()
          ? "Cadastro criado. O indicador recebeu 50 Claves."
          : "Cadastro criado. O e-mail ainda precisa ser confirmado.";
        return { ...novo.rows[0], mensagem };
      } catch (erro) {
        await conexao.query("ROLLBACK");
        if ((erro as { code?: string }).code === "23505") {
          const constraint = (erro as { constraint?: string }).constraint;
          if (constraint === "usuarios_codigo_usuario_uq") {
            if (tentativa === 4) throw new ConflictException("Não foi possível gerar um código de usuário exclusivo.");
            continue;
          }
          throw new ConflictException("E-mail, nome de usuário ou código já cadastrado.");
        }
        throw erro;
      } finally {
        conexao.release();
      }
    }
  }

  private async buscarMunicipiosIbge(sigla: string): Promise<MunicipioIbge[]> {
    const uf = await this.banco.consultar<{ codigoIbgeUf: string }>(
      "SELECT codigo_ibge_uf AS \"codigoIbgeUf\" FROM public.ufs WHERE sigla_uf = $1",
      [sigla.toUpperCase()]
    );
    if (!uf.rowCount) throw new BadRequestException("Selecione um estado válido.");

    try {
      const resposta = await fetch(
        "https://servicodados.ibge.gov.br/api/v1/localidades/estados/" + uf.rows[0].codigoIbgeUf + "/municipios",
        { signal: AbortSignal.timeout(10000) }
      );
      if (!resposta.ok) throw new Error("IBGE indisponível");
      return await resposta.json() as MunicipioIbge[];
    } catch {
      throw new ServiceUnavailableException("Não foi possível consultar as cidades no IBGE agora. Tente novamente.");
    }
  }

  private gerarCodigoUsuario(): string {
    const letras = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let codigo = "";
    for (let indice = 0; indice < 3; indice++) codigo += letras[randomInt(letras.length)];
    return codigo + String(randomInt(1000)).padStart(3, "0");
  }
}

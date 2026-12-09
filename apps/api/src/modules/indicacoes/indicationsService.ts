import { BadRequestException, ConflictException, Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import type { PoolClient } from "pg";
import { BancoDados } from "../../database/databaseConnection";
import { ClavesServico } from "../claves/clavesService";

type DonoCodigo = { id_usuario: string };
type IndicacaoExistente = { id_indicacao: string; codigo_utilizado: string };
type ResumoIndicacoes = {
  codigoIndicacao: string;
  totalIndicados: number;
  clavesRecebidas: string;
  indicacoes: {
    id: string;
    nome: string;
    nomeUsuario: string;
    criadoEm: Date;
    status: "PENDENTE" | "VALIDADA" | "INVALIDADA";
    clavesGeradas: string;
  }[];
};

@Injectable()
export class IndicacoesServico {
  constructor(
    @Inject(BancoDados) private readonly banco: BancoDados,
    @Inject(ClavesServico) private readonly claves: ClavesServico
  ) {}

  async processarCadastro(conexao: PoolClient, idIndicado: string, codigoConvite?: string): Promise<void> {
    const codigo = codigoConvite?.trim().toUpperCase();
    if (!codigo) return;
    if (!/^[A-Z]{3}[0-9]{3}$/.test(codigo)) {
      throw new BadRequestException("O código de convite deve ter três letras e três números.");
    }

    const existente = await conexao.query<IndicacaoExistente>(
      "SELECT id_indicacao, codigo_utilizado FROM public.indicacoes WHERE usuario_indicado_id = $1 FOR UPDATE",
      [idIndicado]
    );
    if (existente.rows[0]) {
      if (existente.rows[0].codigo_utilizado !== codigo) {
        throw new ConflictException("Este cadastro já está associado a outro código de convite.");
      }
      await this.claves.concederRecompensaIndicacao(conexao, existente.rows[0].id_indicacao);
      return;
    }

    const dono = await conexao.query<DonoCodigo>(
      "SELECT id_usuario FROM public.usuarios WHERE codigo_usuario = $1 AND ativo = true",
      [codigo]
    );
    const idIndicador = dono.rows[0]?.id_usuario;
    if (!idIndicador) throw new BadRequestException("Código de convite inválido.");
    if (idIndicador === idIndicado) throw new BadRequestException("Você não pode utilizar seu próprio código de convite.");

    let indicacao: { id_indicacao: string };
    try {
      const criada = await conexao.query<{ id_indicacao: string }>(
        "INSERT INTO public.indicacoes (usuario_indicador_id, usuario_indicado_id, codigo_utilizado, status, recompensa_claves, validada_em) VALUES ($1, $2, $3, 'VALIDADA', 50, CURRENT_TIMESTAMP) RETURNING id_indicacao",
        [idIndicador, idIndicado, codigo]
      );
      indicacao = criada.rows[0];
    } catch (erro) {
      if ((erro as { code?: string }).code === "23505") {
        throw new ConflictException("Este cadastro já está associado a uma indicação.");
      }
      throw erro;
    }
    await this.claves.concederRecompensaIndicacao(conexao, indicacao.id_indicacao);
  }

  async obterMinhasIndicacoes(idUsuario: string): Promise<ResumoIndicacoes> {
    const resumo = await this.banco.consultar<{
      codigoIndicacao: string;
      totalIndicados: number;
      clavesRecebidas: string;
    }>(
      'SELECT u.codigo_usuario AS "codigoIndicacao", ' +
      'COUNT(DISTINCT i.id_indicacao)::int AS "totalIndicados", ' +
      'COALESCE(SUM(CASE WHEN m.status = \'EFETIVADA\' THEN m.quantidade ELSE 0 END), 0)::text AS "clavesRecebidas" ' +
      'FROM public.usuarios u ' +
      'LEFT JOIN public.indicacoes i ON i.usuario_indicador_id = u.id_usuario ' +
      'LEFT JOIN public.claves_movimentacoes m ON m.id_movimentacao = i.movimentacao_claves_id ' +
      'WHERE u.id_usuario = $1 AND u.ativo = true GROUP BY u.id_usuario, u.codigo_usuario',
      [idUsuario]
    );
    if (!resumo.rows[0]) throw new UnauthorizedException("Sua sessão expirou. Entre novamente.");

    const lista = await this.banco.consultar<ResumoIndicacoes["indicacoes"][number]>(
      'SELECT i.id_indicacao::text AS id, indicado.nome_completo AS nome, ' +
      'indicado.nome_usuario AS "nomeUsuario", i.criado_em AS "criadoEm", i.status, ' +
      'CASE WHEN m.status = \'EFETIVADA\' THEN m.quantidade ELSE 0 END::text AS "clavesGeradas" ' +
      'FROM public.indicacoes i ' +
      'JOIN public.usuarios indicado ON indicado.id_usuario = i.usuario_indicado_id ' +
      'LEFT JOIN public.claves_movimentacoes m ON m.id_movimentacao = i.movimentacao_claves_id ' +
      'WHERE i.usuario_indicador_id = $1 ORDER BY i.criado_em DESC, i.id_indicacao DESC',
      [idUsuario]
    );

    return { ...resumo.rows[0], indicacoes: lista.rows };
  }
}
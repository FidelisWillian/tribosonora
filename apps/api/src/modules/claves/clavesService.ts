import { Inject, Injectable, InternalServerErrorException, UnauthorizedException } from "@nestjs/common";
import type { PoolClient } from "pg";
import { BancoDados } from "../../database/databaseConnection";

type SaldoCarteira = { saldoAtual: string };
type IndicacaoParaRecompensa = {
  id_indicacao: string;
  usuario_indicador_id: string;
  recompensa_claves: string;
  movimentacao_claves_id: string | null;
};

@Injectable()
export class ClavesServico {
  constructor(@Inject(BancoDados) private readonly banco: BancoDados) {}

  async obterSaldo(idUsuario: string): Promise<SaldoCarteira> {
    const resultado = await this.banco.consultar<SaldoCarteira>(
      'SELECT COALESCE(c.saldo_atual, 0)::text AS "saldoAtual" FROM public.usuarios u LEFT JOIN public.claves_carteiras c ON c.usuario_id = u.id_usuario WHERE u.id_usuario = $1 AND u.ativo = true',
      [idUsuario]
    );
    if (!resultado.rows[0]) throw new UnauthorizedException("Sua sessão expirou. Entre novamente.");
    return resultado.rows[0];
  }

  async criarCarteira(conexao: PoolClient, idUsuario: string): Promise<void> {
    await conexao.query(
      "INSERT INTO public.claves_carteiras (usuario_id) VALUES ($1) ON CONFLICT (usuario_id) DO NOTHING",
      [idUsuario]
    );
  }

  async concederRecompensaIndicacao(conexao: PoolClient, idIndicacao: string): Promise<void> {
    const indicacao = await conexao.query<IndicacaoParaRecompensa>(
      "SELECT id_indicacao, usuario_indicador_id, recompensa_claves::text, movimentacao_claves_id FROM public.indicacoes WHERE id_indicacao = $1 FOR UPDATE",
      [idIndicacao]
    );
    const dadosIndicacao = indicacao.rows[0];
    if (!dadosIndicacao) {
      throw new InternalServerErrorException("A indicação não foi encontrada para conceder a recompensa.");
    }
    if (dadosIndicacao.movimentacao_claves_id) return;

    const chaveIdempotencia = "INDICACAO:" + dadosIndicacao.id_indicacao;
    const movimentacaoExistente = await conexao.query<{ id_movimentacao: string }>(
      "SELECT id_movimentacao FROM public.claves_movimentacoes WHERE chave_idempotencia = $1",
      [chaveIdempotencia]
    );
    if (movimentacaoExistente.rows[0]) {
      await conexao.query(
        "UPDATE public.indicacoes SET movimentacao_claves_id = $2 WHERE id_indicacao = $1 AND movimentacao_claves_id IS NULL",
        [dadosIndicacao.id_indicacao, movimentacaoExistente.rows[0].id_movimentacao]
      );
      return;
    }

    await this.criarCarteira(conexao, dadosIndicacao.usuario_indicador_id);
    const carteira = await conexao.query<{ saldo_anterior: string; saldo_posterior: string }>(
      "UPDATE public.claves_carteiras SET saldo_atual = saldo_atual + $2::numeric, atualizado_em = CURRENT_TIMESTAMP WHERE usuario_id = $1 RETURNING (saldo_atual - $2::numeric)::text AS saldo_anterior, saldo_atual::text AS saldo_posterior",
      [dadosIndicacao.usuario_indicador_id, dadosIndicacao.recompensa_claves]
    );
    const saldos = carteira.rows[0];
    if (!saldos) {
      throw new InternalServerErrorException("Não foi possível atualizar a carteira de Claves.");
    }

    const movimentacao = await conexao.query<{ id_movimentacao: string }>(
      "INSERT INTO public.claves_movimentacoes (usuario_id, tipo, origem, referencia_id, quantidade, saldo_anterior, saldo_posterior, status, chave_idempotencia, efetivado_em) VALUES ($1, 'CREDITO', 'INDICACAO', $2, $3::numeric, $4::numeric, $5::numeric, 'EFETIVADA', $6, CURRENT_TIMESTAMP) RETURNING id_movimentacao",
      [
        dadosIndicacao.usuario_indicador_id,
        dadosIndicacao.id_indicacao,
        dadosIndicacao.recompensa_claves,
        saldos.saldo_anterior,
        saldos.saldo_posterior,
        chaveIdempotencia
      ]
    );
    await conexao.query(
      "UPDATE public.indicacoes SET movimentacao_claves_id = $2 WHERE id_indicacao = $1",
      [dadosIndicacao.id_indicacao, movimentacao.rows[0].id_movimentacao]
    );
  }
}
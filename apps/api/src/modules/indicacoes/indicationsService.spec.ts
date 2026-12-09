import assert from "node:assert/strict";
import { test } from "node:test";
import type { PoolClient, QueryResult, QueryResultRow } from "pg";
import { BadRequestException } from "@nestjs/common";
import { BancoDados } from "../../database/databaseConnection";
import { ClavesServico } from "../claves/clavesService";
import { IndicacoesControlador } from "./indicationsController";
import { IndicacoesServico } from "./indicationsService";
import { SessaoServico } from "../autenticacao/sessionService";

type RegistroIndicacao = {
  id_indicacao: string;
  usuario_indicador_id: string;
  usuario_indicado_id: string;
  codigo_utilizado: string;
  recompensa_claves: string;
  movimentacao_claves_id: string | null;
  status: "VALIDADA";
};
type RegistroMovimentacao = {
  id_movimentacao: string;
  usuario_id: string;
  quantidade: number;
  saldo_anterior: number;
  saldo_posterior: number;
  chave_idempotencia: string;
  status: "EFETIVADA";
};

function criarSimulador(codigos: Record<string, string> = { ABC123: "indicador-1" }) {
  const saldo = new Map<string, number>([["indicador-1", 0]]);
  const indicacoes: RegistroIndicacao[] = [];
  const movimentacoes: RegistroMovimentacao[] = [];
  let proximoIdIndicacao = 1;
  let proximoIdMovimentacao = 1;

  function conexao(): PoolClient {
    const cliente = {
      query: async <T extends QueryResultRow = QueryResultRow>(
        comando: string,
        valores: unknown[] = []
      ): Promise<QueryResult<T>> => {
        const idUm = String(valores[0] ?? "");
        let linhas: Record<string, unknown>[] = [];

        if (comando.includes("SELECT id_indicacao, codigo_utilizado")) {
          const existente = indicacoes.find((item) => item.usuario_indicado_id === idUm);
          linhas = existente ? [{ id_indicacao: existente.id_indicacao, codigo_utilizado: existente.codigo_utilizado }] : [];
        } else if (comando.includes("SELECT id_usuario FROM public.usuarios WHERE codigo_usuario")) {
          const id = codigos[idUm];
          linhas = id ? [{ id_usuario: id }] : [];
        } else if (comando.includes("INSERT INTO public.indicacoes")) {
          const usuarioIndicador = String(valores[0]);
          const usuarioIndicado = String(valores[1]);
          if (indicacoes.some((item) => item.usuario_indicado_id === usuarioIndicado)) {
            throw Object.assign(new Error("duplicate indication"), { code: "23505" });
          }
          const item: RegistroIndicacao = {
            id_indicacao: String(proximoIdIndicacao++),
            usuario_indicador_id: usuarioIndicador,
            usuario_indicado_id: usuarioIndicado,
            codigo_utilizado: String(valores[2]),
            recompensa_claves: "50.00",
            movimentacao_claves_id: null,
            status: "VALIDADA"
          };
          indicacoes.push(item);
          linhas = [{ id_indicacao: item.id_indicacao }];
        } else if (comando.includes("SELECT id_indicacao, usuario_indicador_id")) {
          const item = indicacoes.find((linha) => linha.id_indicacao === idUm);
          linhas = item ? [{
            id_indicacao: item.id_indicacao,
            usuario_indicador_id: item.usuario_indicador_id,
            recompensa_claves: item.recompensa_claves,
            movimentacao_claves_id: item.movimentacao_claves_id
          }] : [];
        } else if (comando.includes("SELECT id_movimentacao FROM public.claves_movimentacoes")) {
          const existente = movimentacoes.find((item) => item.chave_idempotencia === idUm);
          linhas = existente ? [{ id_movimentacao: existente.id_movimentacao }] : [];
        } else if (comando.includes("INSERT INTO public.claves_carteiras")) {
          const usuario = idUm;
          if (!saldo.has(usuario)) saldo.set(usuario, 0);
        } else if (comando.includes("UPDATE public.claves_carteiras SET")) {
          const usuario = idUm;
          const quantidade = Number(valores[1]);
          const anterior = saldo.get(usuario) ?? 0;
          const posterior = anterior + quantidade;
          saldo.set(usuario, posterior);
          linhas = [{ saldo_anterior: anterior.toFixed(2), saldo_posterior: posterior.toFixed(2) }];
        } else if (comando.includes("INSERT INTO public.claves_movimentacoes")) {
          const movimento: RegistroMovimentacao = {
            id_movimentacao: String(proximoIdMovimentacao++),
            usuario_id: String(valores[0]),
            quantidade: Number(valores[2]),
            saldo_anterior: Number(valores[3]),
            saldo_posterior: Number(valores[4]),
            chave_idempotencia: String(valores[5]),
            status: "EFETIVADA"
          };
          if (movimentacoes.some((item) => item.chave_idempotencia === movimento.chave_idempotencia)) {
            throw Object.assign(new Error("duplicate idempotency key"), { code: "23505" });
          }
          movimentacoes.push(movimento);
          linhas = [{ id_movimentacao: movimento.id_movimentacao }];
        } else if (comando.includes("UPDATE public.indicacoes SET movimentacao_claves_id")) {
          const indicacao = indicacoes.find((item) => item.id_indicacao === idUm);
          if (indicacao) indicacao.movimentacao_claves_id = String(valores[1]);
        }

        return { rows: linhas as unknown as T[], rowCount: linhas.length } as QueryResult<T>;
      }
    };
    return cliente as unknown as PoolClient;
  }

  return { saldo, registrosIndicacao: indicacoes, movimentacoes, conexao };
}

function criarServicos() {
  const simulador = criarSimulador();
  const claves = new ClavesServico({} as BancoDados);
  const indicacoes = new IndicacoesServico({} as BancoDados, claves);
  return { ...simulador, claves, indicacoes };
}

test("indicação válida cria vínculo, crédito de 50 e lançamento rastreável", async () => {
  const sistema = criarServicos();
  await sistema.indicacoes.processarCadastro(sistema.conexao(), "indicado-1", "ABC123");

  assert.equal(sistema.registrosIndicacao.length, 1);
  assert.equal(sistema.registrosIndicacao[0].status, "VALIDADA");
  assert.equal(sistema.saldo.get("indicador-1"), 50);
  assert.equal(sistema.movimentacoes.length, 1);
  assert.equal(sistema.movimentacoes[0].quantidade, 50);
  assert.equal(sistema.movimentacoes[0].saldo_anterior, 0);
  assert.equal(sistema.movimentacoes[0].saldo_posterior, 50);
  assert.equal(sistema.movimentacoes[0].chave_idempotencia, "INDICACAO:" + sistema.registrosIndicacao[0].id_indicacao);
});

test("código inexistente rejeita o cadastro sem registrar indicação ou crédito", async () => {
  const sistema = criarServicos();
  await assert.rejects(
    sistema.indicacoes.processarCadastro(sistema.conexao(), "indicado-1", "XYZ999"),
    (erro: unknown) => erro instanceof BadRequestException
  );
  assert.equal(sistema.registrosIndicacao.length, 0);
  assert.equal(sistema.movimentacoes.length, 0);
  assert.equal(sistema.saldo.get("indicador-1"), 0);
});

test("autoindicação é rejeitada sem criar recompensa", async () => {
  const sistema = criarServicos();
  const autoindicacao = criarSimulador({ ABC123: "usuario-novo" });
  const servico = new IndicacoesServico({} as BancoDados, new ClavesServico({} as BancoDados));
  await assert.rejects(
    servico.processarCadastro(autoindicacao.conexao(), "usuario-novo", "ABC123"),
    (erro: unknown) => erro instanceof BadRequestException
  );
  assert.equal(autoindicacao.registrosIndicacao.length, 0);
  assert.equal(autoindicacao.movimentacoes.length, 0);
});

test("reprocessar a mesma indicação não duplica o crédito nem o ledger", async () => {
  const sistema = criarServicos();
  await sistema.indicacoes.processarCadastro(sistema.conexao(), "indicado-1", "ABC123");
  await sistema.indicacoes.processarCadastro(sistema.conexao(), "indicado-1", "ABC123");

  assert.equal(sistema.saldo.get("indicador-1"), 50);
  assert.equal(sistema.movimentacoes.length, 1);
  assert.equal(sistema.registrosIndicacao.length, 1);
});

test("saldo materializado corresponde à soma dos créditos registrados", async () => {
  const sistema = criarServicos();
  await sistema.indicacoes.processarCadastro(sistema.conexao(), "indicado-1", "ABC123");
  await sistema.indicacoes.processarCadastro(sistema.conexao(), "indicado-2", "ABC123");

  const somaLedger = sistema.movimentacoes.reduce((total, item) => total + item.quantidade, 0);
  assert.equal(sistema.saldo.get("indicador-1"), somaLedger);
  assert.equal(somaLedger, 100);
});

test("indicações simultâneas do mesmo indicador preservam ambos os créditos", async () => {
  const sistema = criarServicos();
  await Promise.all([
    sistema.indicacoes.processarCadastro(sistema.conexao(), "indicado-1", "ABC123"),
    sistema.indicacoes.processarCadastro(sistema.conexao(), "indicado-2", "ABC123")
  ]);

  assert.equal(sistema.saldo.get("indicador-1"), 100);
  assert.equal(sistema.movimentacoes.length, 2);
  assert.deepEqual(
    sistema.movimentacoes.map((item) => [item.saldo_anterior, item.saldo_posterior]).sort((a, b) => a[0] - b[0]),
    [[0, 50], [50, 100]]
  );
});

test("endpoint de listagem usa exclusivamente o usuário autenticado", async () => {
  const consultas: { comando: string; valores: unknown[] }[] = [];
  const banco = {
    consultar: async (comando: string, valores: unknown[] = []) => {
      consultas.push({ comando, valores });
      if (comando.includes("codigoIndicacao")) {
        return { rows: [{ codigoIndicacao: "USR123", totalIndicados: 0, clavesRecebidas: "0.00" }], rowCount: 1 };
      }
      return { rows: [], rowCount: 0 };
    }
  } as unknown as BancoDados;
  const servico = new IndicacoesServico(banco, {} as ClavesServico);
  const sessao = new SessaoServico();
  const controlador = new IndicacoesControlador(servico, sessao);

  const resposta = await controlador.obterMinhasIndicacoes("Bearer " + sessao.criarToken("usuario-autenticado"));

  assert.equal(resposta.codigoIndicacao, "USR123");
  assert.equal(consultas.length, 2);
  assert.deepEqual(consultas.map((consulta) => consulta.valores), [["usuario-autenticado"], ["usuario-autenticado"]]);
  assert.ok(consultas.every((consulta) => consulta.comando.includes("WHERE u.id_usuario = $1") || consulta.comando.includes("WHERE i.usuario_indicador_id = $1")));
});
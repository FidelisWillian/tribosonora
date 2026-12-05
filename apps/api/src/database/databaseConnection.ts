import { Injectable, OnModuleDestroy } from "@nestjs/common";
import { Pool } from "pg";

@Injectable()
export class BancoDados implements OnModuleDestroy {
  private readonly conexao = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30000
  });

  consultar<T extends import("pg").QueryResultRow = import("pg").QueryResultRow>(
    comando: string,
    valores: unknown[] = []
  ) {
    return this.conexao.query<T>(comando, valores);
  }

  obterConexao() {
    return this.conexao.connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.conexao.end();
  }
}

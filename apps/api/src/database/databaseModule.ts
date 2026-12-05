import { Global, Module } from "@nestjs/common";
import { BancoDados } from "./databaseConnection";

@Global()
@Module({
  providers: [BancoDados],
  exports: [BancoDados]
})
export class BancoDadosModulo {}

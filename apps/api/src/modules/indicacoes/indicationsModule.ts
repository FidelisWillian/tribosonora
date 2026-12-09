import { Module } from "@nestjs/common";
import { AutenticacaoModulo } from "../autenticacao/authenticationModule";
import { ClavesModulo } from "../claves/clavesModule";
import { IndicacoesControlador } from "./indicationsController";
import { IndicacoesServico } from "./indicationsService";

@Module({
  imports: [AutenticacaoModulo, ClavesModulo],
  controllers: [IndicacoesControlador],
  providers: [IndicacoesServico],
  exports: [IndicacoesServico]
})
export class IndicacoesModulo {}
import { Module } from "@nestjs/common";
import { AutenticacaoModulo } from "../autenticacao/authenticationModule";
import { ClavesControlador } from "./clavesController";
import { ClavesServico } from "./clavesService";

@Module({
  imports: [AutenticacaoModulo],
  controllers: [ClavesControlador],
  providers: [ClavesServico],
  exports: [ClavesServico]
})
export class ClavesModulo {}
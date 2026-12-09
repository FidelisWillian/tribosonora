import { Module } from "@nestjs/common";
import { ClavesModulo } from "../claves/clavesModule";
import { IndicacoesModulo } from "../indicacoes/indicationsModule";
import { CadastroUsuarioControlador } from "./userRegistrationController";
import { CadastroUsuarioServico } from "./userRegistrationService";

@Module({
  imports: [ClavesModulo, IndicacoesModulo],
  controllers: [CadastroUsuarioControlador],
  providers: [CadastroUsuarioServico]
})
export class CadastroUsuarioModulo {}
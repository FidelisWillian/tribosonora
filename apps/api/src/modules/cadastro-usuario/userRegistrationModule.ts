import { Module } from "@nestjs/common";
import { CadastroUsuarioControlador } from "./userRegistrationController";
import { CadastroUsuarioServico } from "./userRegistrationService";

@Module({ controllers: [CadastroUsuarioControlador], providers: [CadastroUsuarioServico] })
export class CadastroUsuarioModulo {}
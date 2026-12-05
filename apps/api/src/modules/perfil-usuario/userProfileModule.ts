import { Module } from "@nestjs/common";
import { AutenticacaoModulo } from "../autenticacao/authenticationModule";
import { PerfilUsuarioControlador } from "./userProfileController";
import { PerfilUsuarioServico } from "./userProfileService";

@Module({ imports: [AutenticacaoModulo], controllers: [PerfilUsuarioControlador], providers: [PerfilUsuarioServico] })
export class PerfilUsuarioModulo {}
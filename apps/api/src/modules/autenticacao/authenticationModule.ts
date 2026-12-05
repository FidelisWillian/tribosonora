import { Module } from "@nestjs/common";
import { AutenticacaoControlador } from "./authenticationController";
import { AutenticacaoServico } from "./authenticationService";
import { SessaoServico } from "./sessionService";

@Module({ controllers: [AutenticacaoControlador], providers: [AutenticacaoServico, SessaoServico], exports: [SessaoServico] })
export class AutenticacaoModulo {}
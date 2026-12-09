import { Controller, Get, Headers, Inject } from "@nestjs/common";
import { SessaoServico } from "../autenticacao/sessionService";
import { ClavesServico } from "./clavesService";

@Controller("claves")
export class ClavesControlador {
  constructor(
    @Inject(ClavesServico) private readonly claves: ClavesServico,
    @Inject(SessaoServico) private readonly sessao: SessaoServico
  ) {}

  @Get("carteira")
  obterCarteira(@Headers("authorization") autorizacao?: string) {
    return this.claves.obterSaldo(this.sessao.obterIdUsuario(autorizacao));
  }
}
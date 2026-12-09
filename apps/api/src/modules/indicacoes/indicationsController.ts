import { Controller, Get, Headers, Inject } from "@nestjs/common";
import { SessaoServico } from "../autenticacao/sessionService";
import { IndicacoesServico } from "./indicationsService";

@Controller("indicacoes")
export class IndicacoesControlador {
  constructor(
    @Inject(IndicacoesServico) private readonly indicacoes: IndicacoesServico,
    @Inject(SessaoServico) private readonly sessao: SessaoServico
  ) {}

  @Get("minhas")
  obterMinhasIndicacoes(@Headers("authorization") autorizacao?: string) {
    const idUsuario = this.sessao.obterIdUsuario(autorizacao);
    return this.indicacoes.obterMinhasIndicacoes(idUsuario);
  }
}
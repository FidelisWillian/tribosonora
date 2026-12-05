import { Body, Controller, Inject, Post } from "@nestjs/common";
import { LoginUsuarioDto } from "./dto/loginUserDto";
import { AutenticacaoServico } from "./authenticationService";

@Controller("autenticacao")
export class AutenticacaoControlador {
  constructor(@Inject(AutenticacaoServico) private readonly autenticacao: AutenticacaoServico) {}

  @Post("login")
  entrar(@Body() dados: LoginUsuarioDto) {
    return this.autenticacao.entrar(dados);
  }

  @Post("reativar")
  reativar(@Body() dados: LoginUsuarioDto) {
    return this.autenticacao.reativar(dados);
  }
}
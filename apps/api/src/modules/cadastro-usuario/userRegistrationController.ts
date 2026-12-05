import { Body, Controller, Get, Inject, Param, Post } from "@nestjs/common";
import { CadastroUsuarioDto } from "./dto/userRegistrationDto";
import { CadastroUsuarioServico } from "./userRegistrationService";

@Controller("cadastro")
export class CadastroUsuarioControlador {
  constructor(@Inject(CadastroUsuarioServico) private readonly cadastro: CadastroUsuarioServico) {}

  @Get("ufs")
  listarUfs() {
    return this.cadastro.listarUfs();
  }

  @Get("ufs/:sigla/cidades")
  listarCidadesCadastradas(@Param("sigla") sigla: string) {
    return this.cadastro.listarCidadesCadastradas(sigla);
  }

  @Get("ufs/:sigla/cidades/ibge")
  listarCidadesDoIbge(@Param("sigla") sigla: string) {
    return this.cadastro.listarCidadesDoIbge(sigla);
  }

  @Post("usuarios")
  criarUsuario(@Body() dados: CadastroUsuarioDto) {
    return this.cadastro.criarUsuario(dados);
  }
}
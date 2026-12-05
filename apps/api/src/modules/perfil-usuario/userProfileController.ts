import { Body, Controller, Get, Headers, Inject, Param, Post, Put } from "@nestjs/common";
import { AtualizarPerfilUsuarioDto, IncluirCidadePerfilDto } from "./dto/updateUserProfileDto";
import { PerfilUsuarioServico } from "./userProfileService";

@Controller("usuarios")
export class PerfilUsuarioControlador {
  constructor(@Inject(PerfilUsuarioServico) private readonly perfil: PerfilUsuarioServico) {}

  @Get("admin/total")
  obterTotalUsuarios(@Headers("authorization") autorizacao?: string) {
    return this.perfil.obterTotalUsuarios(autorizacao);
  }

  @Get(":id/perfil")
  obterPerfil(@Param("id") id: string, @Headers("authorization") autorizacao?: string) {
    return this.perfil.obterPerfil(id, autorizacao);
  }

  @Post(":id/perfil/cidades/validar")
  validarCidadePerfil(
    @Param("id") id: string,
    @Body() dados: IncluirCidadePerfilDto,
    @Headers("authorization") autorizacao?: string
  ) {
    return this.perfil.validarCidadePerfil(id, dados, autorizacao);
  }

  @Put(":id/perfil")
  atualizarPerfil(
    @Param("id") id: string,
    @Body() dados: AtualizarPerfilUsuarioDto,
    @Headers("authorization") autorizacao?: string
  ) {
    return this.perfil.atualizarPerfil(id, dados, autorizacao);
  }

  @Post(":id/perfil/desativar")
  desativarConta(@Param("id") id: string, @Headers("authorization") autorizacao?: string) {
    return this.perfil.desativarConta(id, autorizacao);
  }
}
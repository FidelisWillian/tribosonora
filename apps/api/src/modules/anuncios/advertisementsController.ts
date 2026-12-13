import { Body, Controller, Get, Headers, Inject, Param, Post, Put, Query, StreamableFile } from "@nestjs/common";
import { SessaoServico } from "../autenticacao/sessionService";
import { AnunciosServico } from "./advertisementsService";
import { SalvarAnuncioDto } from "./dto/saveAdvertisementDto";

@Controller("anuncios")
export class AnunciosControlador {
  constructor(
    @Inject(AnunciosServico) private readonly anuncios: AnunciosServico,
    @Inject(SessaoServico) private readonly sessao: SessaoServico
  ) {}

  @Post("rascunhos")
  criarRascunho(@Headers("authorization") autorizacao: string | undefined, @Body() dados: SalvarAnuncioDto) {
    return this.anuncios.criarRascunho(this.sessao.obterIdUsuario(autorizacao), dados);
  }

  @Get("minhas")
  listarMeusAnuncios(
    @Headers("authorization") autorizacao: string | undefined,
    @Query("status") status?: string,
    @Query("pagina") pagina?: string,
    @Query("limite") limite?: string
  ) {
    return this.anuncios.listarDoUsuario(this.sessao.obterIdUsuario(autorizacao), status, pagina, limite);
  }

  @Get("minhas/quantidade-ativos")
  contarMeusAnunciosAtivos(@Headers("authorization") autorizacao: string | undefined) {
    return this.anuncios.contarAtivosDoUsuario(this.sessao.obterIdUsuario(autorizacao));
  }

  @Post(":id/renovar")
  renovar(@Param("id") id: string, @Headers("authorization") autorizacao: string | undefined) {
    return this.anuncios.renovar(this.sessao.obterIdUsuario(autorizacao), id);
  }
  @Get(":id/imagem")
  async obterImagem(@Param("id") id: string, @Headers("authorization") autorizacao?: string) {
    const idUsuario = autorizacao ? this.sessao.obterIdUsuario(autorizacao) : undefined;
    const imagem = await this.anuncios.obterImagem(id, idUsuario);
    return new StreamableFile(imagem.conteudo, {
      type: imagem.tipoMime,
      disposition: 'inline; filename="imagem-anuncio"'
    });
  }

  @Get(":id")
  obterUm(@Param("id") id: string, @Headers("authorization") autorizacao?: string) {
    return this.anuncios.obterDoUsuario(this.sessao.obterIdUsuario(autorizacao), id);
  }

  @Put(":id")
  atualizar(@Param("id") id: string, @Headers("authorization") autorizacao: string | undefined, @Body() dados: SalvarAnuncioDto) {
    return this.anuncios.atualizarDoUsuario(this.sessao.obterIdUsuario(autorizacao), id, dados);
  }

  @Post(":id/publicar")
  publicar(@Param("id") id: string, @Headers("authorization") autorizacao: string | undefined) {
    return this.anuncios.publicar(this.sessao.obterIdUsuario(autorizacao), id);
  }

  @Post(":id/encerrar")
  encerrar(@Param("id") id: string, @Headers("authorization") autorizacao: string | undefined) {
    return this.anuncios.encerrar(this.sessao.obterIdUsuario(autorizacao), id);
  }
}
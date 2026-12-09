import { Module } from "@nestjs/common";
import { AutenticacaoModulo } from "../autenticacao/authenticationModule";
import { AnunciosControlador } from "./advertisementsController";
import { AnunciosServico } from "./advertisementsService";

@Module({
  imports: [AutenticacaoModulo],
  controllers: [AnunciosControlador],
  providers: [AnunciosServico]
})
export class AnunciosModulo {}
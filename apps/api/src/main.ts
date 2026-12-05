import "reflect-metadata";
import "dotenv/config";
import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { AplicacaoModulo } from "./app.module";

async function iniciarServidor(): Promise<void> {
  const aplicacao = await NestFactory.create(AplicacaoModulo);
  aplicacao.setGlobalPrefix("api");
  aplicacao.enableCors({ origin: process.env.ORIGEM_FRONTEND ?? "http://localhost:5173" });
  aplicacao.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  const porta = Number(process.env.PORTA_API ?? 3000);
  await aplicacao.listen(porta);
  console.log("API Musik disponível na porta " + porta);
}

void iniciarServidor();

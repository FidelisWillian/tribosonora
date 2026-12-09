import "reflect-metadata";
import "dotenv/config";
import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { NestExpressApplication } from "@nestjs/platform-express";
import { AplicacaoModulo } from "./app.module";

async function iniciarServidor(): Promise<void> {
  const aplicacao = await NestFactory.create<NestExpressApplication>(AplicacaoModulo, { bodyParser: false });
  aplicacao.useBodyParser("json", { limit: "2mb" });
  aplicacao.useBodyParser("urlencoded", { extended: true, limit: "2mb" });
  aplicacao.setGlobalPrefix("api");
  aplicacao.enableCors({ origin: process.env.ORIGEM_FRONTEND ?? "http://localhost:5173" });
  aplicacao.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  const porta = Number(process.env.PORTA_API ?? 3000);
  await aplicacao.listen(porta);
  console.log("API Musik disponível na porta " + porta);
}

void iniciarServidor();
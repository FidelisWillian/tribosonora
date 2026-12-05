import { Injectable, UnauthorizedException } from "@nestjs/common";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

type DadosSessao = { sub: string; exp: number };

@Injectable()
export class SessaoServico {
  private readonly segredo = process.env.MUSIK_SESSAO_SEGREDO || randomBytes(32);

  criarToken(idUsuario: string): string {
    const dados: DadosSessao = { sub: idUsuario, exp: Date.now() + 60 * 60 * 1000 };
    const carga = Buffer.from(JSON.stringify(dados)).toString("base64url");
    return `${carga}.${this.assinar(carga)}`;
  }

  obterIdUsuario(cabecalhoAutorizacao?: string): string {
    const token = cabecalhoAutorizacao?.match(/^Bearer\s+(.+)$/i)?.[1];
    if (!token) throw new UnauthorizedException("Sua sessão expirou. Entre novamente.");
    const [carga, assinatura] = token.split(".");
    if (!carga || !assinatura) throw new UnauthorizedException("Sessão inválida. Entre novamente.");
    const assinaturaEsperada = this.assinar(carga);
    const recebida = Buffer.from(assinatura);
    const esperada = Buffer.from(assinaturaEsperada);
    if (recebida.length !== esperada.length || !timingSafeEqual(recebida, esperada)) {
      throw new UnauthorizedException("Sessão inválida. Entre novamente.");
    }
    try {
      const dados = JSON.parse(Buffer.from(carga, "base64url").toString("utf8")) as DadosSessao;
      if (!dados.sub || !Number.isFinite(dados.exp) || dados.exp <= Date.now()) {
        throw new UnauthorizedException("Sua sessão expirou. Entre novamente.");
      }
      return dados.sub;
    } catch (erro) {
      if (erro instanceof UnauthorizedException) throw erro;
      throw new UnauthorizedException("Sessão inválida. Entre novamente.");
    }
  }

  private assinar(carga: string): string {
    return createHmac("sha256", this.segredo).update(carga).digest("base64url");
  }
}

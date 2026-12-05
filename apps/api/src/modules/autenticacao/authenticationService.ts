import { Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { compare } from "bcryptjs";
import { BancoDados } from "../../database/databaseConnection";
import { LoginUsuarioDto } from "./dto/loginUserDto";
import { SessaoServico } from "./sessionService";

type UsuarioComSenha = {
  idUsuario: string;
  nomeCompleto: string;
  nomeUsuario: string;
  codigoUsuario: string;
  administrador: boolean;
  ativo: boolean;
  senhaHash: string;
};
type UsuarioParaPainel = Omit<UsuarioComSenha, "senhaHash" | "ativo">;

@Injectable()
export class AutenticacaoServico {
  constructor(
    @Inject(BancoDados) private readonly banco: BancoDados,
    @Inject(SessaoServico) private readonly sessao: SessaoServico
  ) {}

  private async buscarUsuarioPorEmail(email: string): Promise<UsuarioComSenha | undefined> {
    const resultado = await this.banco.consultar<UsuarioComSenha>(
      'SELECT id_usuario AS "idUsuario", nome_completo AS "nomeCompleto", ' +
      'nome_usuario AS "nomeUsuario", codigo_usuario AS "codigoUsuario", administrador, ativo, senha_hash AS "senhaHash" ' +
      'FROM public.usuarios WHERE lower(btrim(email)) = $1 LIMIT 1',
      [email]
    );
    return resultado.rows[0];
  }
  async entrar(dados: LoginUsuarioDto): Promise<{ usuario: UsuarioParaPainel; token: string }> {
    const email = dados.email.trim().toLowerCase();
    const usuario = await this.buscarUsuarioPorEmail(email);
    if (!usuario) throw new UnauthorizedException("E-mail ou senha inválidos.");
    const { senhaHash, ativo, ...usuarioParaPainel } = usuario;
    if (!(await compare(dados.senha, senhaHash))) throw new UnauthorizedException("E-mail ou senha inválidos.");
    if (!ativo) throw new UnauthorizedException({ codigoErro: "CONTA_DESATIVADA", message: "Esta conta está desativada." });
    return { usuario: usuarioParaPainel, token: this.sessao.criarToken(usuario.idUsuario) };
  }

  async reativar(dados: LoginUsuarioDto): Promise<{ usuario: UsuarioParaPainel; token: string }> {
    const email = dados.email.trim().toLowerCase();
    const usuario = await this.buscarUsuarioPorEmail(email);
    if (!usuario || !(await compare(dados.senha, usuario.senhaHash))) {
      throw new UnauthorizedException("E-mail ou senha inválidos.");
    }
    const { senhaHash: _senhaHash, ativo, ...usuarioParaPainel } = usuario;
    if (!ativo) {
      await this.banco.consultar(
        `UPDATE public.usuarios
         SET ativo = true, desativado_em = NULL, atualizado_em = CURRENT_TIMESTAMP
         WHERE id_usuario = $1 AND ativo = false`,
        [usuario.idUsuario]
      );
    }
    return { usuario: usuarioParaPainel, token: this.sessao.criarToken(usuario.idUsuario) };
  }
}
export type UsuarioAutenticado = {
  idUsuario: string;
  nomeCompleto: string;
  nomeUsuario: string;
  codigoUsuario: string;
  administrador: boolean;
  token: string;
};

type RespostaLogin = { usuario: Omit<UsuarioAutenticado, "token">; token: string };
type RespostaErro = { codigoErro?: string; message?: string | string[] };

export class ErroAutenticacao extends Error {
  constructor(mensagem: string, readonly codigoErro?: string) {
    super(mensagem);
    this.name = "ErroAutenticacao";
  }
}

async function enviarCredenciais(url: string, email: string, senha: string): Promise<UsuarioAutenticado> {
  const resposta = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, senha })
  });

  const retorno = await resposta.json() as RespostaLogin | RespostaErro;
  if (!resposta.ok) {
    const erro = retorno as RespostaErro;
    const mensagem = erro.message;
    throw new ErroAutenticacao(
      Array.isArray(mensagem) ? mensagem[0] : mensagem ?? "Não foi possível entrar.",
      erro.codigoErro
    );
  }
  const sucesso = retorno as RespostaLogin;
  return { ...sucesso.usuario, token: sucesso.token };
}

export async function autenticarUsuario(email: string, senha: string): Promise<UsuarioAutenticado> {
  return enviarCredenciais("/api/autenticacao/login", email, senha);
}

export async function reativarConta(email: string, senha: string): Promise<UsuarioAutenticado> {
  return enviarCredenciais("/api/autenticacao/reativar", email, senha);
}



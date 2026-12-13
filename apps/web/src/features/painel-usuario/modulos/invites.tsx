import { useEffect, useState } from "react";
import { Botao, MarcaMusik } from "../../../shared/design-system";
import { formatarClaves, obterMinhasIndicacoes, type ResumoIndicacoesUsuario } from "../referralApiService";
import { CabecalhoModulo, CartaoModulo } from "./moduleComponents";

type PropriedadesConvidar = { codigoConvite: string; token: string };

function formatarData(data: string): string {
  const valor = new Date(data);
  if (Number.isNaN(valor.getTime())) return "data indisponível";
  return new Intl.DateTimeFormat("pt-BR").format(valor);
}

function rotuloStatus(status: ResumoIndicacoesUsuario["indicacoes"][number]["status"]): string {
  if (status === "VALIDADA") return "Indicação confirmada";
  if (status === "PENDENTE") return "Aguardando validação";
  return "Indicação invalidada";
}

export function ConvidarUsuario({ codigoConvite, token }: PropriedadesConvidar) {
  const [aviso, definirAviso] = useState("");
  const [dados, definirDados] = useState<ResumoIndicacoesUsuario | null>(null);
  const [carregando, definirCarregando] = useState(true);
  const codigo = dados?.codigoIndicacao || codigoConvite;
  const link = window.location.origin + "/?convite=" + encodeURIComponent(codigo);

  useEffect(() => {
    const controle = new AbortController();
    definirCarregando(true);
    obterMinhasIndicacoes(token, controle.signal)
      .then((resumo) => {
        definirDados(resumo);
        definirAviso("");
      })
      .catch((erro: Error) => {
        if (erro.name !== "AbortError") definirAviso(erro.message);
      })
      .finally(() => {
        if (!controle.signal.aborted) definirCarregando(false);
      });
    return () => controle.abort();
  }, [token]);

  async function copiar(texto: string, rotulo: string) {
    try {
      await navigator.clipboard.writeText(texto);
      definirAviso(rotulo + " copiado.");
    } catch {
      definirAviso("Não foi possível acessar a área de transferência neste navegador.");
    }
  }

  async function baixarCartao() {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    const contexto = canvas.getContext("2d");
    if (!contexto) {
      definirAviso("Não foi possível gerar o cartão neste navegador.");
      return;
    }
    const gradiente = contexto.createLinearGradient(0, 0, 1200, 630);
    gradiente.addColorStop(0, "#3959ff");
    gradiente.addColorStop(1, "#7b24f5");
    contexto.fillStyle = "#f4f2ff";
    contexto.fillRect(0, 0, 1200, 630);
    contexto.fillStyle = gradiente;
    contexto.beginPath();
    contexto.roundRect(44, 44, 1112, 542, 36);
    contexto.fill();
    contexto.fillStyle = "#fff";
    contexto.font = "800 58px Arial";
    contexto.fillText("Tribo Sonora", 100, 150);
    contexto.fillStyle = "#e8e9ff";
    contexto.font = "italic 700 27px Arial";
    contexto.fillText("A sua comunidade de música", 100, 195);
    contexto.fillStyle = "#fff";
    contexto.font = "700 44px Arial";
    contexto.fillText("Vem fazer parte da nossa comunidade!", 100, 340);
    contexto.font = "400 32px Arial";
    contexto.fillText("Use meu código de convite", 100, 420);
    contexto.font = "800 52px Arial";
    contexto.fillText(codigo, 100, 500);
    canvas.toBlob((blob) => {
      if (!blob) {
        definirAviso("Não foi possível gerar o cartão.");
        return;
      }
      const url = URL.createObjectURL(blob);
      const linkDownload = document.createElement("a");
      linkDownload.href = url;
      linkDownload.download = "convite-tribo-sonora.png";
      linkDownload.click();
      URL.revokeObjectURL(url);
      definirAviso("Cartão baixado como imagem PNG.");
    }, "image/png");
  }

  async function compartilharCartao() {
    const texto = "Vem para a Tribo Sonora! Use meu código de convite " + codigo + ": " + link;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Convite Tribo Sonora", text: texto, url: link });
      } catch {
        // O usuário pode fechar o seletor de compartilhamento.
      }
    } else {
      await copiar(texto, "Convite");
    }
  }

  return <section className="painel-pagina modulo-pagina painel-convidar" aria-label="Convidar">
    <CabecalhoModulo titulo="Convidar" descricao="Ajude a Tribo Sonora a crescer! Divulgue seu convite entre músicos, bandas e grupos nas redes sociais." />
    <details className="modulo-guia">
      <summary><span><strong>Saiba mais sobre como funciona</strong><small>Convide pessoas para a comunidade Tribo Sonora.</small></span><b aria-hidden="true">⌄</b></summary>
      <div>
        <h3>Como funciona o convite?</h3>
        <p>Compartilhe seu código, link ou cartão de convite. Quando uma pessoa concluir o cadastro com seu código válido, você recebe 50 Claves na sua conta.</p>
        <p><strong>Importante:</strong> cada cadastro pode gerar uma única recompensa. Contas já existentes não geram Claves adicionais.</p>
      </div>
    </details>
    <div className="convite-grade">
      <CartaoModulo titulo="Seu código" classe="convite-codigo">
        <strong className="convite-codigo-valor">{codigo}</strong>
        <div className="convite-acoes">
          <Botao variante="contorno" onClick={() => copiar(codigo, "Código")}>Copiar código</Botao>
          <Botao variante="contorno" onClick={() => copiar(link, "Link")}>Copiar link</Botao>
        </div>
        <p>Compartilhe seu convite com a comunidade musical.</p>
      </CartaoModulo>
      <CartaoModulo titulo="Cartão de convite" resumo="Compartilhe ou baixe uma imagem para divulgar seu convite." classe="convite-cartao">
        <div className="convite-preview">
          <MarcaMusik className="convite-marca" />
          <strong>Vem fazer parte da nossa comunidade!</strong>
          <span>Use meu código de convite</span>
          <b>{codigo}</b>
        </div>
        <div className="convite-acoes">
          <Botao variante="primario" onClick={compartilharCartao}>Compartilhar cartão</Botao>
          <Botao variante="contorno" onClick={baixarCartao}>Baixar imagem</Botao>
        </div>
      </CartaoModulo>
    </div>
    <CartaoModulo titulo="Suas indicações" resumo="Acompanhe os cadastros feitos com seu código e as Claves recebidas." classe="convite-indicacoes-cartao">
      {carregando && <p className="modulo-vazio">Carregando suas indicações…</p>}
      {!carregando && dados && <>
        <div className="convite-indicacoes-resumo">
          <span>{dados.totalIndicados} {dados.totalIndicados === 1 ? "pessoa indicada" : "pessoas indicadas"}</span>
          <strong>{formatarClaves(dados.clavesRecebidas)} Claves recebidas</strong>
        </div>
        {dados.indicacoes.length > 0
          ? <div className="convite-indicacoes">{dados.indicacoes.map((pessoa) => {
            const claves = Number(pessoa.clavesGeradas);
            return <div className="convite-indicacao" key={pessoa.id}>
              <strong>{pessoa.nome}</strong>
              <span>Entrou em {formatarData(pessoa.criadoEm)} · {rotuloStatus(pessoa.status)}</span>
              <b>{claves > 0 ? "+" + formatarClaves(claves) : "0"} Claves</b>
            </div>;
          })}</div>
          : <p className="modulo-vazio">Você ainda não tem indicações. Compartilhe seu código para convidar a primeira pessoa.</p>}
      </>}
      {!carregando && !dados && <p className="modulo-vazio">Não foi possível carregar as indicações.</p>}
    </CartaoModulo>
    <p className="modulo-aviso" role="status">{aviso}</p>
  </section>;
}

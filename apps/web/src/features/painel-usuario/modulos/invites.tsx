import { useState } from "react";
import { Botao, MarcaMusik } from "../../../shared/design-system";
import { CabecalhoModulo, CartaoModulo } from "./moduleComponents";

const convitesDemo = [{ nome: "Ana Souza", data: "28/10/2026" }, { nome: "Lucas Ferreira", data: "25/10/2026" }, { nome: "Carla Mendes", data: "20/10/2026" }];
export function ConvidarUsuario({ codigoConvite }: { codigoConvite: string }) {
  const [aviso, definirAviso] = useState("");
  const codigo = codigoConvite || "KWF234";
  const link = `${window.location.origin}/?convite=${encodeURIComponent(codigo)}`;
  async function copiar(texto: string, rotulo: string) {
    try { await navigator.clipboard.writeText(texto); definirAviso(`${rotulo} copiado.`); }
    catch { definirAviso("Não foi possível acessar a área de transferência neste navegador."); }
  }
  async function baixarCartao() {
    const canvas = document.createElement("canvas"); canvas.width = 1200; canvas.height = 630;
    const contexto = canvas.getContext("2d");
    if (!contexto) { definirAviso("Não foi possível gerar o cartão neste navegador."); return; }
    const gradiente = contexto.createLinearGradient(0, 0, 1200, 630); gradiente.addColorStop(0, "#3959ff"); gradiente.addColorStop(1, "#7b24f5");
    contexto.fillStyle = "#f4f2ff"; contexto.fillRect(0, 0, 1200, 630); contexto.fillStyle = gradiente; contexto.beginPath(); contexto.roundRect(44, 44, 1112, 542, 36); contexto.fill();
    const simbolo = new Image();
    simbolo.onload = () => {
      contexto.drawImage(simbolo, 100, 87, 76, 71);
      contexto.fillStyle = "#123fa7";
      contexto.font = "800 46px Arial";
      contexto.fillText("Tribo", 194, 125);
      contexto.fillStyle = "#7512d2";
      contexto.fillText("Sonora", 194, 165);
      contexto.fillStyle = "#e8e9ff";
      contexto.font = "italic 700 27px Arial";
      contexto.fillText("A sua comunidade de música", 194, 201);
      contexto.fillStyle = "#fff"; contexto.font = "700 44px Arial"; contexto.fillText("Vem fazer parte da nossa comunidade!", 100, 340); contexto.font = "400 32px Arial"; contexto.fillText("Use meu código de convite", 100, 420); contexto.font = "800 52px Arial"; contexto.fillText(codigo, 100, 500);
      canvas.toBlob((blob) => { if (!blob) { definirAviso("Não foi possível gerar o cartão."); return; } const url = URL.createObjectURL(blob); const linkDownload = document.createElement("a"); linkDownload.href = url; linkDownload.download = "convite-tribosonora.png"; linkDownload.click(); URL.revokeObjectURL(url); definirAviso("Cartão baixado como imagem PNG."); }, "image/png");
    };
    simbolo.onerror = () => definirAviso("Não foi possível carregar o símbolo da marca.");
    simbolo.src = "/imagens/logo-tribosonora-simbolo.svg";
  }
  async function compartilharCartao() {
    const texto = `Vem para o TriboSonora! Use meu código de convite ${codigo}: ${link}`;
    if (navigator.share) { try { await navigator.share({ title: "Convite TriboSonora", text: texto, url: link }); } catch { /* O usuário pode fechar o seletor de compartilhamento. */ } }
    else await copiar(texto, "Convite");
  }
  return <section className="painel-pagina modulo-pagina" aria-label="Convidar">
    <CabecalhoModulo titulo="Convidar" descricao="Ajude o Musik a crescer! Divulgue seu convite entre músicos, bandas e grupos nas redes sociais." />
    <details className="modulo-guia"><summary><span><strong>Saiba mais sobre como funciona</strong><small>Convide pessoas para a comunidade Musik.</small></span><b aria-hidden="true">⌄</b></summary><div><h3>Como funciona o convite?</h3><p>Compartilhe seu código, link ou cartão de convite nas redes sociais e comunidades musicais. Seu indicado acessa o Musik e realiza o cadastro utilizando o seu código. Após a confirmação do novo cadastro, você recebe 50 Claves na sua conta.</p><p><strong>Importante:</strong> a recompensa é concedida uma única vez por novo usuário cadastrado. Cadastros duplicados ou de usuários já existentes não geram Claves adicionais.</p></div></details>
    <div className="convite-grade"><CartaoModulo titulo="Seu código" classe="convite-codigo"><strong className="convite-codigo-valor">{codigo}</strong><div className="convite-acoes"><Botao variante="contorno" onClick={() => copiar(codigo, "Código")}>Copiar código</Botao><Botao variante="contorno" onClick={() => copiar(link, "Link")}>Copiar link</Botao></div><p>Compartilhe seu convite com a comunidade musical.</p></CartaoModulo>
      <CartaoModulo titulo="Cartão de convite" resumo="Compartilhe ou baixe uma imagem para divulgar seu convite." classe="convite-cartao"><div className="convite-preview"><MarcaMusik className="convite-marca" /><strong>Vem fazer parte da nossa comunidade!</strong><span>Use meu código de convite</span><b>{codigo}</b></div><div className="convite-acoes"><Botao variante="primario" onClick={compartilharCartao}>Compartilhar cartão</Botao><Botao variante="contorno" onClick={baixarCartao}>Baixar imagem</Botao></div></CartaoModulo>
    </div>
    <CartaoModulo titulo="Indicações confirmadas" resumo="A lista e as recompensas dependem da integração de convites."><p className="modulo-nota-demo">Exemplos demonstrativos do mockup; não representam cadastros reais nem saldo persistido.</p><div className="convite-indicacoes">{convitesDemo.map((pessoa) => <div className="convite-indicacao" key={pessoa.nome}><strong>{pessoa.nome}</strong><span>Entrou em {pessoa.data}</span><b>+50 Claves</b></div>)}</div><p className="convite-resumo-demo">Você já trouxe 3 pessoas · 150 Claves demonstrativas</p></CartaoModulo>
    <p className="modulo-aviso" role="status">{aviso}</p>
  </section>;
}

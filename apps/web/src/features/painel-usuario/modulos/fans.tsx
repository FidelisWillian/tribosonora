import { useState, type FormEvent } from "react";
import { Botao, PopupNotificacao } from "../../../shared/design-system";
import { CabecalhoModulo, CartaoModulo } from "./moduleComponents";

const fasDemo = [
  { nome: "Marcos Oliveira", usuario: "@marcosoliveira", desde: "outubro de 2026" },
  { nome: "Ana Souza", usuario: "@anasouza", desde: "outubro de 2026" },
  { nome: "Lucas Ferreira", usuario: "@lucasferreira", desde: "outubro de 2026" },
];

export function MeusFasUsuario() {
  const [confirmacaoAberta, definirConfirmacaoAberta] = useState(false);

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    evento.currentTarget.reset();
    definirConfirmacaoAberta(true);
  }

  return <section className="painel-pagina modulo-pagina" aria-label="Meus fãs">
    <CabecalhoModulo titulo="Meus fãs" descricao="Reúna sua comunidade e compartilhe shows, lançamentos e novidades com quem acompanha sua música." />
    <CartaoModulo titulo="Enviar comunicado aos fãs" resumo="Compartilhe um show, lançamento ou novidade com todos os fãs da sua banda." classe="fas-form-cartao">
      <form className="fas-form" onSubmit={enviar}>
        <label>Assunto<input required maxLength={120} placeholder="Ex.: Show neste sábado" /></label>
        <label>Mensagem<textarea required rows={4} placeholder="Conte as novidades para sua comunidade" /></label>
        <Botao variante="primario" type="submit">Enviar para todos os fãs</Botao>
      </form>
    </CartaoModulo>
    <CartaoModulo titulo="Minha comunidade" resumo={`${fasDemo.length} fãs`} classe="fas-lista">
      {fasDemo.map((fa) => <article className="modulo-linha fas-linha" key={fa.usuario}>
        <div className="modulo-avatar" aria-hidden="true">{fa.nome.split(" ").map((parte) => parte[0]).slice(0, 2).join("")}</div>
        <div className="modulo-linha-info"><strong>{fa.nome}</strong><span>{fa.usuario} · Fã desde {fa.desde}</span></div>
      </article>)}
    </CartaoModulo>
    {confirmacaoAberta && <PopupNotificacao
      variante="sucesso"
      titulo="Envio de teste concluído"
      mensagem="O envio aos fãs ainda não está disponível."
      textoBotao="OK"
      aoFechar={() => definirConfirmacaoAberta(false)}
    />}
  </section>;
}

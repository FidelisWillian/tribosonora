import { useState, type FormEvent } from "react";
import { Botao } from "../../../shared/design-system";
import { CabecalhoModulo, CartaoModulo, AbasModulo } from "./moduleComponents";

type Conversa = { id: number; anuncio: string; pessoa: string; status: string; mensagens: { texto: string; minha: boolean; hora: string }[] };
const conversasIniciais: Conversa[] = [{ id: 1, anuncio: "Guitarra elétrica usada", pessoa: "Carlos Mendes", status: "Não lida", mensagens: [{ texto: "Olá! A guitarra ainda está disponível? Tenho interesse e gostaria de saber se acompanha o case.", minha: false, hora: "Hoje, 10:42" }] }];
export function MensagensUsuario() {
  const [conversas, definirConversas] = useState(conversasIniciais);
  const [aba, definirAba] = useState<"Meus anúncios" | "Outros anúncios">("Meus anúncios");
  const [aberta, definirAberta] = useState<number | null>(null);
  const [busca, definirBusca] = useState("");
  const [resposta, definirResposta] = useState("");
  const [aviso, definirAviso] = useState("");
  const filtradas = conversas.filter((item) => (aba === "Meus anúncios" || item.id === 2) && `${item.anuncio} ${item.pessoa} ${item.status}`.toLocaleLowerCase("pt-BR").includes(busca.toLocaleLowerCase("pt-BR")));
  function enviar(evento: FormEvent<HTMLFormElement>, id: number) {
    evento.preventDefault(); const texto = resposta.trim(); if (!texto) return;
    definirConversas((atuais) => atuais.map((c) => c.id === id ? { ...c, status: "Respondida", mensagens: [...c.mensagens, { texto, minha: true, hora: "Agora" }] } : c));
    definirResposta(""); definirAviso("Resposta exibida somente nesta demonstração local.");
  }
  return <section className="painel-pagina modulo-pagina" aria-label="Mensagens">
    <CabecalhoModulo titulo="Mensagens" descricao="Mensagens recebidas sobre anúncios publicados por você." />
    <CartaoModulo titulo="Conversas" classe="mensagens-cartao"><div className="mensagens-filtros"><AbasModulo itens={["Meus anúncios", "Outros anúncios"] as const} atual={aba} aoMudar={(item) => { definirAba(item); definirAberta(null); }} rotulo="Filtrar mensagens"/><label className="modulo-busca">Buscar mensagens<input type="search" placeholder="Buscar por anúncio ou pessoa" value={busca} onChange={(e) => definirBusca(e.target.value)} /></label></div>
      <div className="mensagens-lista">{filtradas.map((conversa) => <article className={`mensagem-conversa ${aberta === conversa.id ? "aberta" : ""}`} key={conversa.id}><button type="button" className="mensagem-resumo" aria-expanded={aberta === conversa.id} onClick={() => definirAberta(aberta === conversa.id ? null : conversa.id)}><span className="mensagem-resumo-copy"><strong>{conversa.anuncio}</strong><span>{conversa.pessoa}</span></span><span className={`mensagem-status ${conversa.status === "Não lida" ? "nao-lida" : ""}`}>{conversa.status}</span><span className="mensagem-seta" aria-hidden="true">⌄</span></button>{aberta === conversa.id && <div className="mensagem-detalhe"><div className="mensagem-historico">{conversa.mensagens.map((m, i) => <div className={`mensagem-balao ${m.minha ? "minha" : ""}`} key={`${conversa.id}-${i}`}><strong>{m.minha ? "Sua resposta" : `Mensagem de ${conversa.pessoa}`}</strong><p>{m.texto}</p><small>{m.hora}</small></div>)}</div><form className="mensagem-responder" onSubmit={(e) => enviar(e, conversa.id)}><label htmlFor={`responder-${conversa.id}`}>Responder</label><textarea id={`responder-${conversa.id}`} rows={3} value={resposta} onChange={(e) => definirResposta(e.target.value)} placeholder="Escreva sua mensagem"/><Botao variante="primario" type="submit">Enviar</Botao></form></div>}</article>)}{filtradas.length === 0 && <p className="modulo-vazio">Nenhuma mensagem encontrada.</p>}</div>
    </CartaoModulo><p className="modulo-nota-demo">Conversas e respostas ilustrativas. O envio real será conectado ao sistema de mensagens.</p><p className="modulo-aviso" role="status">{aviso}</p>
  </section>;
}

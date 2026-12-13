import { useState } from "react";
import { CabecalhoModulo, CartaoModulo } from "./moduleComponents";

type PerfilSeguido = { id: number; nome: string; usuario: string; detalhe: string };
const perfisSeguidosIniciais: PerfilSeguido[] = [{ id: 1, nome: "Banda Aurora", usuario: "@bandaaurora", detalhe: "Rock alternativo" }, { id: 2, nome: "Café do Som", usuario: "@cafedosom", detalhe: "Café e música ao vivo" }, { id: 3, nome: "Estúdio Onda", usuario: "@estudioonda", detalhe: "Gravação e produção musical" }];
export function SouFaUsuario() {
  const [perfis, definirPerfis] = useState(perfisSeguidosIniciais); const [aviso, definirAviso] = useState("");
  return <section className="painel-pagina modulo-pagina" aria-label="Sou fã"><CabecalhoModulo titulo="Sou fã" descricao="Veja os perfis que você escolheu acompanhar e deixe de ser fã quando quiser."/><CartaoModulo titulo="Perfis que acompanho" resumo={`${perfis.length} ${perfis.length === 1 ? "perfil" : "perfis"}`} classe="soufa-lista">{perfis.length ? perfis.map((perfil) => <article className="modulo-linha soufa-linha" key={perfil.id}><div className="modulo-linha-info"><strong>{perfil.nome}</strong><span>{perfil.usuario} · {perfil.detalhe}</span></div><button type="button" className="modulo-botao-contorno" onClick={() => { definirPerfis((atuais) => atuais.filter((p) => p.id !== perfil.id)); definirAviso(`${perfil.nome} foi removido desta lista demonstrativa local.`); }}>Deixar de ser fã</button></article>) : <p className="modulo-vazio">Você ainda não é fã de nenhum perfil. Visite artistas, comércios e serviços e toque em “Virar fã” para acompanhá-los.</p>}</CartaoModulo><p className="modulo-aviso" role="status">{aviso}</p></section>;
}

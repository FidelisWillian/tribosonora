import type { ReactNode } from "react";

export function CabecalhoModulo({ titulo, descricao, acao }: { titulo: string; descricao: string; acao?: ReactNode }) {
  return <header className="modulo-cabecalho"><div><h1>{titulo}</h1><p>{descricao}</p></div>{acao}</header>;
}

export function CartaoModulo({ titulo, resumo, children, classe = "" }: { titulo: string; resumo?: string; children?: ReactNode; classe?: string }) {
  return <section className={"modulo-cartao " + classe}><header className="modulo-cartao-cabecalho"><div><h2>{titulo}</h2>{resumo && <p>{resumo}</p>}</div></header>{children}</section>;
}

export function AbasModulo<T extends string,>({ itens, atual, aoMudar, rotulo }: { itens: readonly T[]; atual: T; aoMudar: (aba: T) => void; rotulo: string }) {
  return <div className="modulo-abas" role="tablist" aria-label={rotulo}>{itens.map((aba) => <button type="button" role="tab" aria-selected={aba === atual} className={aba === atual ? "ativa" : ""} key={aba} onClick={() => aoMudar(aba)}>{aba}</button>)}</div>;
}
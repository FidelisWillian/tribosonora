import type { MouseEventHandler, ReactNode } from "react";
import { MarcaMusik } from "./musikBrand";

type PropriedadesCabecalhoMusik = {
  children: ReactNode;
  className?: string;
  classeAcoes?: string;
  hrefMarca?: string;
  aoClicarMarca?: MouseEventHandler<HTMLAnchorElement>;
};

export function CabecalhoMusik({ children, className = "", classeAcoes = "", hrefMarca = "/", aoClicarMarca }: PropriedadesCabecalhoMusik) {
  const classeCabecalho = ["cabecalho-musik", className].filter(Boolean).join(" ");
  const classeAcoesCabecalho = ["cabecalho-musik__acoes", classeAcoes].filter(Boolean).join(" ");

  return (
    <header className={classeCabecalho}>
      <MarcaMusik href={hrefMarca} onClick={aoClicarMarca} />
      <div className={classeAcoesCabecalho}>{children}</div>
    </header>
  );
}

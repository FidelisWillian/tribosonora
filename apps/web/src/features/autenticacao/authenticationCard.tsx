import { useState, type CSSProperties, type ReactNode } from "react";
import { Botao, MarcaMusik } from "../../shared/design-system";
import "./authentication.css";

type PropriedadesCartao = {
  children: ReactNode;
  tituloId: string;
  aoFechar: () => void;
  classe?: string;
};

export function CartaoAutenticacao({ children, tituloId, aoFechar, classe }: PropriedadesCartao) {
  const [topDocumento] = useState(() => typeof window === "undefined" ? 0 : window.scrollY);
  const estiloCamada = { "--auth-top-documento": `${topDocumento}px` } as CSSProperties;

  return (
    <>
      <div className="sombreamento-autenticacao" aria-hidden="true" />
      <div className="camada-autenticacao" style={estiloCamada} role="presentation">
        <section className={`cartao-autenticacao ${classe ?? ""}`} role="dialog" aria-modal="true" aria-labelledby={tituloId}>
          <Botao variante="texto" compacto className="botao-fechar" aria-label="Fechar" onClick={aoFechar}>×</Botao>
          <MarcaMusik className="marca-autenticacao" />
          {children}
        </section>
      </div>
    </>
  );
}

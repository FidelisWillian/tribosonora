import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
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

  useEffect(() => {
    if (classe !== "cartao-login") return;

    const overflowDocumentoAnterior = document.documentElement.style.overflow;
    const overflowBodyAnterior = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    return () => {
      document.documentElement.style.overflow = overflowDocumentoAnterior;
      document.body.style.overflow = overflowBodyAnterior;
    };
  }, [classe]);
  return (
    <>
      <div className="sombreamento-autenticacao" aria-hidden="true" />
      <div className={"camada-autenticacao " + (classe === "cartao-login" ? "camada-autenticacao--login" : "")} style={estiloCamada} role="presentation">
        <section className={`cartao-autenticacao ${classe ?? ""}`} role="dialog" aria-modal="true" aria-labelledby={tituloId}>
          <Botao variante="texto" compacto className="botao-fechar" aria-label="Fechar" onClick={aoFechar}>×</Botao>
          <MarcaMusik className="marca-autenticacao" />
          {children}
        </section>
      </div>
    </>
  );
}

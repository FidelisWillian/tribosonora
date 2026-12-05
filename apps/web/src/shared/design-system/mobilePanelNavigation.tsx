import type { MouseEventHandler, ReactNode } from "react";
import { MarcaMusik } from "./musikBrand";

type PropriedadesMenuPainelMobile = {
  id: string;
  rotulo: string;
  aberto: boolean;
  aoFechar: () => void;
  children: ReactNode;
  hrefMarca?: string;
  aoClicarMarca?: MouseEventHandler<HTMLAnchorElement>;
};

export function MenuPainelMobile({
  id,
  rotulo,
  aberto,
  aoFechar,
  children,
  hrefMarca = "/",
  aoClicarMarca,
}: PropriedadesMenuPainelMobile) {
  const estado = aberto ? "aberto" : "";

  return (
    <>
      <div
        className={"ui-painel-menu-mobile-fundo " + estado}
        aria-hidden="true"
        onClick={aoFechar}
      />
      <aside
        id={id}
        className={"ui-painel-menu-mobile " + estado}
        aria-label={rotulo}
        aria-hidden={!aberto}
      >
        <div className="ui-painel-menu-mobile-cabecalho">
          <MarcaMusik
            className="ui-painel-menu-mobile-marca"
            href={hrefMarca}
            onClick={aoClicarMarca}
          />
          <button
            type="button"
            className="ui-painel-menu-mobile-fechar"
            aria-label="Fechar menu"
            onClick={aoFechar}
          >
            ×
          </button>
        </div>
        <nav className="ui-painel-menu-mobile-lista" aria-label={rotulo}>
          {children}
        </nav>
      </aside>
    </>
  );
}

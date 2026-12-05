import type { AnchorHTMLAttributes } from "react";

type PropriedadesMarcaMusik = AnchorHTMLAttributes<HTMLAnchorElement> & {
  estatica?: boolean;
  mostrarTagline?: boolean;
};

export function MarcaMusik({
  className = "",
  href = "/",
  estatica = false,
  mostrarTagline = true,
  ...propriedades
}: PropriedadesMarcaMusik) {
  const classe = ["marca-musik", className].filter(Boolean).join(" ");
  const conteudo = (
    <>
      <img
        className="marca-musik__simbolo"
        src="/imagens/logo-tribosonora-simbolo.svg"
        alt=""
        aria-hidden="true"
      />
      <span className="marca-musik__texto">
        <strong aria-label="TriboSonora"><span>Tribo</span><span>Sonora</span></strong>
        {mostrarTagline && <small>A sua comunidade de música</small>}
      </span>
    </>
  );

  if (estatica) {
    return <span className={classe} role="img" aria-label="TriboSonora">{conteudo}</span>;
  }

  return (
    <a className={classe} href={href} aria-label="TriboSonora, início" {...propriedades}>
      {conteudo}
    </a>
  );
}
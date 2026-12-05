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
  const classe = ["marca-musik", mostrarTagline && "marca-musik--com-slogan", className].filter(Boolean).join(" ");
  const simboloENome = (
    <>
      <img
        className="marca-musik__simbolo"
        src="/imagens/logo-tribosonora-simbolo.svg"
        alt=""
        aria-hidden="true"
      />
      <span className="marca-musik__texto">
        <strong aria-label="Tribo Sonora"><span>Tribo</span><span>Sonora</span></strong>
      </span>
    </>
  );
  const conteudo = mostrarTagline ? (
    <>
      <span className="marca-musik__assinatura">{simboloENome}</span>
      <small className="marca-musik__slogan">A sua comunidade de música</small>
    </>
  ) : simboloENome;

  if (estatica) {
    return <span className={classe} role="img" aria-label={mostrarTagline ? "Tribo Sonora, a sua comunidade de música" : "Tribo Sonora"}>{conteudo}</span>;
  }

  return (
    <a className={classe} href={href} aria-label={mostrarTagline ? "Tribo Sonora, a sua comunidade de música, início" : "Tribo Sonora, início"} {...propriedades}>
      {conteudo}
    </a>
  );
}

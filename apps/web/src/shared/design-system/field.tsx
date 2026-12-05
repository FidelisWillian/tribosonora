import type { ReactNode } from "react";

type PropriedadesCampo = {
  htmlFor: string;
  rotulo: ReactNode;
  children: ReactNode;
  className?: string;
  classeRotulo?: string;
};

export function Campo({ htmlFor, rotulo, children, className = "", classeRotulo = "" }: PropriedadesCampo) {
  const classe = ["ui-campo", className].filter(Boolean).join(" ");
  const classeLabel = ["ui-campo__rotulo", classeRotulo].filter(Boolean).join(" ");
  return (
    <div className={classe}>
      <label className={classeLabel} htmlFor={htmlFor}>{rotulo}</label>
      {children}
    </div>
  );
}

import type { ButtonHTMLAttributes } from "react";

export type VarianteBotao = "primario" | "contorno" | "texto";

type PropriedadesBotao = ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: VarianteBotao;
  compacto?: boolean;
};

export function Botao({ variante = "primario", compacto = false, className = "", type = "button", ...propriedades }: PropriedadesBotao) {
  const classe = ["ui-botao", `ui-botao--${variante}`, compacto ? "ui-botao--compacto" : "", className].filter(Boolean).join(" ");
  return <button type={type} className={classe} {...propriedades} />;
}

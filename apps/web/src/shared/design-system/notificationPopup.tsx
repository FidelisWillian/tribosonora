import { useEffect, useId, useRef } from "react";
import { Botao } from "./button";

export type VariantePopupNotificacao = "erro" | "sucesso" | "aviso" | "informacao";

type PropriedadesPopupNotificacao = {
  variante: VariantePopupNotificacao;
  titulo: string;
  mensagem: string;
  aoFechar: () => void;
  textoBotao?: string;
  aoAcao?: () => void;
  carregando?: boolean;
};

function IconeNotificacao({ variante }: { variante: VariantePopupNotificacao }) {
  if (variante === "sucesso") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>;
  }
  if (variante === "aviso") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.8 19h18.4L12 3Z" /><path d="M12 9v4.5M12 17h.01" /></svg>;
  }
  if (variante === "informacao") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>;
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5M12 16.5h.01" /></svg>;
}

export function PopupNotificacao({ variante, titulo, mensagem, aoFechar, textoBotao = "Tentar novamente", aoAcao, carregando = false }: PropriedadesPopupNotificacao) {
  const dialogoRef = useRef<HTMLDialogElement>(null);
  const id = useId();

  function fechar() {
    if (dialogoRef.current?.open) dialogoRef.current.close();
    aoFechar();
  }

  useEffect(() => {
    const dialogo = dialogoRef.current;
    if (dialogo && !dialogo.open) dialogo.showModal();
    return () => {
      if (dialogo?.open) dialogo.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogoRef}
      className={`popup-notificacao popup-notificacao--${variante}`}
      role="alertdialog"
      aria-labelledby={`${id}-titulo`}
      aria-describedby={`${id}-mensagem`}
      onCancel={(evento) => { evento.preventDefault(); fechar(); }}
    >
      <Botao variante="texto" compacto className="popup-notificacao__fechar" aria-label="Fechar aviso" onClick={fechar}>×</Botao>
      <span className="popup-notificacao__icone"><IconeNotificacao variante={variante} /></span>
      <h2 id={`${id}-titulo`}>{titulo}</h2>
      <p id={`${id}-mensagem`}>{mensagem}</p>
      <Botao
        variante="primario"
        className="popup-notificacao__confirmar"
        onClick={aoAcao ? aoAcao : fechar}
        disabled={carregando}
      >
        {carregando ? "Reativando..." : textoBotao}
      </Botao>
    </dialog>
  );
}

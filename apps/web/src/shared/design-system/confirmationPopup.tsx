import { useEffect, useId, useRef } from "react";
import { Botao } from "./button";

type PropriedadesPopupConfirmacao = {
  titulo: string;
  mensagem: string;
  textoConfirmar: string;
  confirmando?: boolean;
  aoConfirmar: () => void;
  aoCancelar: () => void;
};

export function PopupConfirmacao({ titulo, mensagem, textoConfirmar, confirmando = false, aoConfirmar, aoCancelar }: PropriedadesPopupConfirmacao) {
  const dialogoRef = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const dialogo = dialogoRef.current;
    if (dialogo && !dialogo.open) dialogo.showModal();
    return () => { if (dialogo?.open) dialogo.close(); };
  }, []);

  function cancelar() {
    if (confirmando) return;
    if (dialogoRef.current?.open) dialogoRef.current.close();
    aoCancelar();
  }

  return (
    <dialog
      ref={dialogoRef}
      className="popup-confirmacao"
      aria-labelledby={`${id}-titulo`}
      aria-describedby={`${id}-mensagem`}
      onCancel={(evento) => { evento.preventDefault(); cancelar(); }}
    >
      <span className="popup-confirmacao__icone" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3 2.8 19h18.4L12 3Z"/><path d="M12 9v4.5M12 17h.01"/></svg></span>
      <h2 id={`${id}-titulo`}>{titulo}</h2>
      <p id={`${id}-mensagem`}>{mensagem}</p>
      <div className="popup-confirmacao__acoes">
        <Botao variante="contorno" onClick={cancelar} disabled={confirmando}>Cancelar</Botao>
        <button className="popup-confirmacao__perigoso" type="button" onClick={aoConfirmar} disabled={confirmando}>
          {confirmando ? "Desativando..." : textoConfirmar}
        </button>
      </div>
    </dialog>
  );
}

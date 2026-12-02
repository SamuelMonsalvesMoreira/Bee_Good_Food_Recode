import { useEffect, useId, useRef, type ReactNode } from 'react';

interface Props {
  aberto: boolean;
  titulo: string;
  children: ReactNode;
  aoFechar: () => void;
  acoes: ReactNode;
}

/** Dialogo modal nativo: foco preso, Esc fecha e o foco volta para quem abriu. */
export function Dialogo({ aberto, titulo, children, aoFechar, acoes }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const idTitulo = useId();

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (aberto && !dialogo.open) dialogo.showModal?.();
    if (!aberto && dialogo.open) dialogo.close?.();
  }, [aberto]);

  // Esc dispara "cancel" e o navegador fecha o dialogo, gerando "close": basta ouvir o close.
  return (
    <dialog ref={ref} className="dialogo" aria-labelledby={idTitulo} onClose={aoFechar}>
      <h2 id={idTitulo}>{titulo}</h2>
      <div className="dialogo-corpo">{children}</div>
      <div className="linha-acoes dialogo-acoes">{acoes}</div>
    </dialog>
  );
}

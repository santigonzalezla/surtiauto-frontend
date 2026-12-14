'use client';

import {useEffect, useRef} from 'react';
import type {ConfirmState} from '@/hooks/useConfirm';
import styles from './confirmmodal.module.css';

interface ConfirmModalProps
{
    confirmState: ConfirmState | null;
    onConfirm:    () => void;
    onCancel:     () => void;
}

// Se usa con useConfirm(), nunca con window.confirm. El <dialog> nativo atrapa el foco y cierra con Escape.
const ConfirmModal = ({confirmState, onConfirm, onCancel}: ConfirmModalProps) =>
{
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() =>
    {
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (confirmState && !dialog.open) dialog.showModal();
        if (!confirmState && dialog.open) dialog.close();
    }, [confirmState]);

    // Clic en el fondo (fuera de la caja) equivale a cancelar
    const handleBackdropClick = (clickEvent: React.MouseEvent<HTMLDialogElement>) =>
    {
        if (clickEvent.target === dialogRef.current) onCancel();
    };

    return (
        // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- el teclado ya cierra con Escape (onCancel); el clic es solo en el fondo
        <dialog ref={dialogRef} className={styles.dialog} aria-labelledby="confirm-title" onCancel={onCancel} onClick={handleBackdropClick}>
            {confirmState && (
                <div className={styles.content}>
                    <h2 id="confirm-title" className={styles.title}>{confirmState.title}</h2>
                    <p className={styles.message}>{confirmState.message}</p>
                    <div className={styles.actions}>
                        <button type="button" className={styles.cancel} onClick={onCancel}>{confirmState.cancelLabel ?? 'Cancelar'}</button>
                        <button type="button" className={styles.confirm} data-danger={confirmState.isDanger ?? false} onClick={onConfirm}>
                            {confirmState.confirmLabel ?? 'Confirmar'}
                        </button>
                    </div>
                </div>
            )}
        </dialog>
    );
};

export default ConfirmModal;

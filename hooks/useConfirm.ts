'use client';

import {useCallback, useState} from 'react';

export interface ConfirmOptions
{
    title:         string;
    message:       string;
    confirmLabel?: string;
    cancelLabel?:  string;   // cuando la acción también se llama "Cancelar" (cancelar un pedido)
    isDanger?:     boolean;
}

export interface ConfirmState extends ConfirmOptions
{
    resolve: (isConfirmed: boolean) => void;
}

// const isConfirmed = await confirm({...}); se pinta con <ConfirmModal/>
export const useConfirm = () =>
{
    const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);

    const confirm = useCallback((options: ConfirmOptions): Promise<boolean> =>
        new Promise(resolve => setConfirmState({...options, resolve})), []);

    const settle = useCallback((isConfirmed: boolean) =>
    {
        confirmState?.resolve(isConfirmed);
        setConfirmState(null);
    }, [confirmState]);

    const handleConfirm = useCallback(() => settle(true), [settle]);
    const handleCancel  = useCallback(() => settle(false), [settle]);

    return {confirm, confirmState, handleConfirm, handleCancel};
};

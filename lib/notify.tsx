'use client';

import {toast} from 'sonner';
import EventToast, {type EventToastProps} from '@/app/components/ui/eventtoast/EventToast';
import type {ApiError} from '@/app/interfaces/api-error';

// Único punto para mostrar toasts: los componentes nunca llaman a toast() directo
export const notify =
{
    success: (title: string, description?: string) => toast.success(title, {description}),
    error:   (title: string, description?: string) => toast.error(title, {description, duration: 5000}),
    info:    (title: string, description?: string) => toast.info(title, {description}),
    warning: (title: string, description?: string) => toast.warning(title, {description}),

    // Operaciones largas (subir imágenes): useFetch devuelve null cuando falla
    promise: <Result,>(pending: Promise<Result | null>, messages: {loading: string; success: string; error: string}) =>
        toast.promise(pending.then(result =>
        {
            if (result === null) throw new Error(messages.error);
            return result;
        }), messages),
};

export const notifyEvent = (props: Omit<EventToastProps, 'id'>, duration = 5000) =>
    toast.custom(toastId => <EventToast id={toastId} {...props}/>, {duration});

// Errores de la API: el texto ya viene del catálogo del backend (skill error-codes)
export const notifyApiError = (apiError: ApiError) => notify.error(apiError.message);

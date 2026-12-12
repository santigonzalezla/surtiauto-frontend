'use client';

import {useCallback, useEffect, useRef, useState} from 'react';
import {useAuth} from '@/context/AuthContext';
import {API_BASE_URL} from '@/lib/constants';
import {notifyApiError} from '@/lib/notify';
import {toApiError, type ApiError} from '@/app/interfaces/api-error';

// Único cliente HTTP de los componentes cliente (skill frontend-data-fetching).
// Los server components de la tienda usan lib/api.ts.

export interface UseFetchOptions
{
    method?:       'GET' | 'POST' | 'PATCH' | 'DELETE';
    body?:         unknown;
    headers?:      Record<string, string>;
    immediate?:    boolean;
    responseType?: 'json' | 'blob';
    isFormData?:   boolean;
    auth?:         boolean;   // false en los endpoints públicos de la tienda (carrito, búsqueda)
}

export interface UseFetchResult<Result>
{
    data:      Result | null;
    isLoading: boolean;
    error:     ApiError | null;
    execute:   (overrideOptions?: Partial<UseFetchOptions>, overrideUrl?: string) => Promise<Result | null>;
    reset:     () => void;
}

const parseResponseBody = async <Result,>(response: Response, responseType: UseFetchOptions['responseType']): Promise<Result> =>
{
    if (responseType === 'blob') return await response.blob() as Result;
    const responseText = await response.text();
    return (responseText.length > 0 ? JSON.parse(responseText) : null) as Result;
};

export function useFetch<Result = unknown>(url: string, options: UseFetchOptions = {}): UseFetchResult<Result>
{
    const isImmediate = options.immediate ?? true;

    const [data,      setData]      = useState<Result | null>(null);
    const [isLoading, setIsLoading] = useState(isImmediate);
    const [error,     setError]     = useState<ApiError | null>(null);

    const {accessToken, logout, refreshAccessToken, isHydrated} = useAuth();

    // Las opciones cambian de identidad en cada render: se leen de un ref para no relanzar el efecto
    const optionsRef = useRef(options);
    useEffect(() => { optionsRef.current = options; });

    const execute = useCallback(async (overrideOptions: Partial<UseFetchOptions> = {}, overrideUrl?: string): Promise<Result | null> =>
    {
        setIsLoading(true);
        setError(null);

        const mergedOptions = {...optionsRef.current, ...overrideOptions};
        const isFormData    = mergedOptions.isFormData ?? false;
        const sendsAuth     = mergedOptions.auth ?? true;

        const sendRequest = (token: string | null): Promise<Response> =>
        {
            const headers: Record<string, string> = {...mergedOptions.headers};
            if (!isFormData)        headers['Content-Type']  = 'application/json';
            if (sendsAuth && token) headers['Authorization'] = `Bearer ${token}`;

            const method   = mergedOptions.method ?? 'GET';
            const hasBody  = mergedOptions.body !== undefined && method !== 'GET';
            const bodyInit = isFormData ? mergedOptions.body as FormData : JSON.stringify(mergedOptions.body);

            // no-store: Safari cacheaba GET autenticados y las listas no refrescaban
            return fetch(`${API_BASE_URL}/${overrideUrl ?? url}`, {method, headers, cache: 'no-store', body: hasBody ? bodyInit : undefined});
        };

        try
        {
            let response = await sendRequest(accessToken);

            if (response.status === 401 && sendsAuth && accessToken)
            {
                const renewedToken = await refreshAccessToken();
                if (renewedToken) response = await sendRequest(renewedToken);
                if (!renewedToken || response.status === 401) await logout();
            }

            // El backend siempre responde {statusCode, code, message}; si no, toApiError usa SRV_000
            if (!response.ok) throw toApiError(await response.json().catch(() => null), response.status);

            const responseData = await parseResponseBody<Result>(response, mergedOptions.responseType);
            setData(responseData);
            return responseData;
        }
        catch (requestError)
        {
            const apiError = toApiError(requestError);
            setError(apiError);
            if (apiError.code === 'AUTH_003') notifyApiError(apiError);
            console.error('[useFetch]', apiError.code, apiError.message);
            return null;
        }
        finally
        {
            setIsLoading(false);
        }
    }, [url, accessToken, logout, refreshAccessToken]);

    const reset = useCallback(() =>
    {
        setData(null);
        setIsLoading(false);
        setError(null);
    }, []);

    useEffect(() =>
    {
        if (!isImmediate || !isHydrated) return;
        if ((optionsRef.current.auth ?? true) && !accessToken) return;
        void execute();
    }, [execute, isImmediate, isHydrated, accessToken]);

    return {data, isLoading, error, execute, reset};
}

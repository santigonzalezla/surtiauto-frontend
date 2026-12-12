'use client';

import {createContext, useCallback, useContext, useEffect, useState, useSyncExternalStore, type ReactNode} from 'react';
import {API_BASE_URL, SESSION_HINT_KEY} from '@/lib/constants';
import {hydrationStore} from '@/lib/localStore';
import {toApiError, type ApiError} from '@/app/interfaces/api-error';
import type {SessionUser} from '@/app/interfaces/interfaces';

// El access token vive solo en memoria; el refresh token va en la cookie httpOnly sa_rt
// (path /api/auth) y nunca lo toca JavaScript.

interface AuthContextType
{
    accessToken:        string | null;
    user:               SessionUser | null;
    isAuthenticated:    boolean;
    isHydrated:         boolean;
    login:              (email: string, password: string) => Promise<ApiError | null>;
    logout:             () => Promise<void>;
    refreshAccessToken: () => Promise<string | null>;
}

// ─── HELPERS ───────────────────────────────────────────────────────────────────

// Una sola petición de refresh en vuelo aunque fallen varias a la vez
let refreshInFlight: Promise<string | null> | null = null;

const requestRefresh = (): Promise<string | null> =>
{
    refreshInFlight ??= fetch(`${API_BASE_URL}/auth/refresh`, {method: 'POST', credentials: 'include'})
        .then(async response => (response.ok ? ((await response.json()) as {accessToken: string}).accessToken : null))
        .catch(() => null)
        .finally(() => { refreshInFlight = null; });

    return refreshInFlight;
};

const fetchSessionUser = async (accessToken: string): Promise<SessionUser | null> =>
{
    const response = await fetch(`${API_BASE_URL}/auth/me`, {headers: {Authorization: `Bearer ${accessToken}`}, cache: 'no-store'});
    return response.ok ? (await response.json()) as SessionUser : null;
};

const readSessionHint = (): boolean =>
{
    try { return localStorage.getItem(SESSION_HINT_KEY) === '1'; }
    catch { return false; }
};

const writeSessionHint = (isActive: boolean): void =>
{
    try
    {
        if (isActive) localStorage.setItem(SESSION_HINT_KEY, '1');
        else          localStorage.removeItem(SESSION_HINT_KEY);
    }
    catch
    {
        // Safari en modo privado puede bloquear localStorage: la sesión sigue en memoria
    }
};

const noopSubscribe = () => () => {};

// ─── PROVIDER ──────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({children}: {children: ReactNode})
{
    const [accessToken,   setAccessToken]   = useState<string | null>(null);
    const [user,          setUser]          = useState<SessionUser | null>(null);
    const [isRefreshDone, setIsRefreshDone] = useState(false);

    const isMounted      = useSyncExternalStore(hydrationStore.subscribe, hydrationStore.getSnapshot, hydrationStore.getServerSnapshot);
    const hasSessionHint = useSyncExternalStore(noopSubscribe, readSessionHint, () => false);
    const isHydrated     = isMounted && (!hasSessionHint || isRefreshDone);

    // Al cargar, si hubo sesión antes, intenta renovarla con la cookie
    useEffect(() =>
    {
        if (!hasSessionHint) return;
        let isCancelled = false;

        void requestRefresh()
            .then(async renewedToken =>
            {
                if (isCancelled) return;
                if (!renewedToken) return writeSessionHint(false);
                const sessionUser = await fetchSessionUser(renewedToken);
                if (isCancelled) return;
                setAccessToken(renewedToken);
                setUser(sessionUser);
            })
            .finally(() => { if (!isCancelled) setIsRefreshDone(true); });

        return () => { isCancelled = true; };
    }, [hasSessionHint]);

    const login = useCallback(async (email: string, password: string): Promise<ApiError | null> =>
    {
        try
        {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method:      'POST',
                headers:     {'Content-Type': 'application/json'},
                credentials: 'include',
                body:        JSON.stringify({email, password}),
            });

            if (!response.ok) return toApiError(await response.json().catch(() => null), response.status);

            const {accessToken: newAccessToken} = await response.json() as {accessToken: string};
            writeSessionHint(true);
            setAccessToken(newAccessToken);
            setUser(await fetchSessionUser(newAccessToken));
            return null;
        }
        catch (requestError)
        {
            return toApiError(requestError);
        }
    }, []);

    const logout = useCallback(async () =>
    {
        await fetch(`${API_BASE_URL}/auth/logout`, {method: 'POST', credentials: 'include'}).catch(() => undefined);
        writeSessionHint(false);
        setAccessToken(null);
        setUser(null);
    }, []);

    const refreshAccessToken = useCallback(async (): Promise<string | null> =>
    {
        const renewedToken = await requestRefresh();
        setAccessToken(renewedToken);
        if (!renewedToken)
        {
            setUser(null);
            writeSessionHint(false);
        }
        return renewedToken;
    }, []);

    return (
        <AuthContext.Provider value={{
            accessToken,
            user,
            isAuthenticated: !!accessToken && !!user,
            isHydrated,
            login,
            logout,
            refreshAccessToken,
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthContextType
{
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider');
    return context;
}

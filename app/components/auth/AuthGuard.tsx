'use client';

import {useEffect, type ReactNode} from 'react';
import {useRouter} from 'next/navigation';
import {useAuth} from '@/context/AuthContext';
import type {UserRole} from '@/app/interfaces/enums';

interface AuthGuardProps
{
    children: ReactNode;
    roles?:   UserRole[];
}

// Protege el panel: sin sesión manda a ingresar; sin el rol, al dashboard.
// No pinta nada hasta saber si hay sesión, para que no se vea el panel un instante.
export function AuthGuard({children, roles}: AuthGuardProps)
{
    const {isAuthenticated, isHydrated, user} = useAuth();
    const router  = useRouter();
    const hasRole = !roles || (!!user && roles.includes(user.role));

    useEffect(() =>
    {
        if (!isHydrated) return;
        if (!isAuthenticated) router.replace('/admin/ingresar');
        else if (!hasRole)    router.replace('/admin');
    }, [isHydrated, isAuthenticated, hasRole, router]);

    if (!isHydrated || !isAuthenticated || !hasRole) return null;
    return <>{children}</>;
}

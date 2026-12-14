import type {ComponentType} from 'react';
import {AuthGuard} from '@/app/components/auth/AuthGuard';
import type {UserRole} from '@/app/interfaces/enums';

// Restringe una página concreta por rol (por ejemplo, Configuración solo para Admin)
export const withAuth = <Props extends object>(Component: ComponentType<Props>, roles?: UserRole[]) =>
{
    const Wrapped = (props: Props) => <AuthGuard roles={roles}><Component {...props}/></AuthGuard>;
    Wrapped.displayName = `withAuth(${Component.displayName || Component.name})`;
    return Wrapped;
};

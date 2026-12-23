'use client';

import {useRouter} from 'next/navigation';
import PanelCard from '@/app/components/admin/panelcard/PanelCard';
import UserList from '@/app/components/admin/users/UserList';
import Button from '@/app/components/ui/button/Button';
import {UserRole} from '@/app/interfaces/enums';
import type {PanelUser} from '@/app/interfaces/interfaces';
import {useAuth} from '@/context/AuthContext';
import {useFetch} from '@/hooks/useFetch';
import {ROLE_DESCRIPTIONS} from '@/lib/admin-users.util';
import styles from './settings.module.css';

// Usuarios y roles (Figma de Configuración): vista rápida del equipo; se gestiona en Usuarios
const TeamCard = () =>
{
    const router = useRouter();
    const {user: sessionUser} = useAuth();
    const {data: users, error} = useFetch<PanelUser[]>('user');

    return (
        <PanelCard title="Usuarios y roles" action={<Button href="/admin/usuarios" variant="secondary">Invitar</Button>}>
            {error ? (
                <p className={styles.hint}>No pudimos cargar el equipo.</p>
            ) : !users ? (
                <p className={styles.hint}>Cargando equipo…</p>
            ) : (
                <UserList users={users} selectedId={null} currentUserId={sessionUser?.id} onSelect={() => router.push('/admin/usuarios')}/>
            )}
            <p className={styles.hint}><strong>Administrador:</strong> {ROLE_DESCRIPTIONS[UserRole.ADMIN]}</p>
            <p className={styles.hint}><strong>Editor:</strong> {ROLE_DESCRIPTIONS[UserRole.EDITOR]}</p>
        </PanelCard>
    );
};

export default TeamCard;

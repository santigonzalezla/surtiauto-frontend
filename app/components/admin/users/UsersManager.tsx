'use client';

import {useEffect, useRef, useState} from 'react';
import {UserPlus} from 'lucide-react';
import PageHeader from '@/app/components/admin/pageheader/PageHeader';
import PanelCard from '@/app/components/admin/panelcard/PanelCard';
import Button from '@/app/components/ui/button/Button';
import ConfirmModal from '@/app/components/ui/confirmmodal/ConfirmModal';
import UserEditor from './UserEditor';
import UserList from './UserList';
import {UserRole} from '@/app/interfaces/enums';
import {useAuth} from '@/context/AuthContext';
import {useConfirm} from '@/hooks/useConfirm';
import {useFetch} from '@/hooks/useFetch';
import {notifyApiError} from '@/lib/notify';
import {describeUsers, ROLE_DESCRIPTIONS} from '@/lib/admin-users.util';
import type {PanelUser} from '@/app/interfaces/interfaces';
import styles from './usersmanager.module.css';

const NEW_USER = 'new';   // id del editor cuando se invita a alguien

// Admin · Usuarios: el equipo a la izquierda y el editor a la derecha. Solo para administradores
// (el backend responde AUTH_003 a un editor).
const UsersManager = () =>
{
    const {user: sessionUser} = useAuth();
    const isAdmin = sessionUser?.role === UserRole.ADMIN;
    const {data: loadedUsers, isLoading, error: loadError} = useFetch<PanelUser[]>('user', {immediate: isAdmin});
    const {confirm, confirmState, handleConfirm, handleCancel} = useConfirm();

    const [editedUsers, setUsers]      = useState<PanelUser[] | null>(null);
    const [selectedId,  setSelectedId] = useState<string | null>(null);
    const editorRef = useRef<HTMLDivElement>(null);

    const users        = editedUsers ?? loadedUsers ?? [];
    const selectedUser = users.find(user => user.id === selectedId) ?? null;
    const isEditorOpen = selectedId === NEW_USER || selectedUser !== null;

    useEffect(() => { if (loadError) notifyApiError(loadError); }, [loadError]);

    // En pantallas angostas el editor queda debajo de la lista: se lleva la vista hasta él
    const openEditor = (userId: string) =>
    {
        setSelectedId(userId);
        if (window.matchMedia('(max-width: 1100px)').matches)
            requestAnimationFrame(() => editorRef.current?.scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'}));
    };

    // Al crear no se cambia la selección: el editor tiene key={selectedId} y, si se remonta, se pierde la pantalla
    // con el enlace de invitación o la contraseña generada, que se muestran una sola vez. "Listo" lo cierra.
    const handleSaved = (savedUser: PanelUser, isNew: boolean) =>
        setUsers(isNew ? [...users, savedUser] : users.map(user => (user.id === savedUser.id ? savedUser : user)));

    const handleDeleted = (userId: string) =>
    {
        setUsers(users.filter(user => user.id !== userId));
        setSelectedId(null);
    };

    if (sessionUser && !isAdmin)
        return (
            <div className={styles.page}>
                <PageHeader title="Usuarios" subtitle="Solo los administradores gestionan el equipo."/>
                <p className={styles.state}>Pídele a un administrador que te dé acceso si necesitas cambiar usuarios.</p>
            </div>
        );

    return (
        <div className={styles.page}>
            <PageHeader
                title="Usuarios"
                subtitle={users.length ? `${describeUsers(users)} · quién entra al panel y qué puede hacer` : ' '}
                actions={<Button icon={<UserPlus/>} onClick={() => openEditor(NEW_USER)}>Invitar usuario</Button>}
            />

            {isLoading && !users.length ? (
                <p className={styles.state}>Cargando usuarios…</p>
            ) : loadError && !users.length ? (
                <p className={styles.state}>No pudimos cargar los usuarios. Recarga la página en unos segundos.</p>
            ) : (
                <div className={styles.content}>
                    <div className={styles.column}>
                        <PanelCard title="Equipo">
                            <UserList users={users} selectedId={selectedId === NEW_USER ? null : selectedId} currentUserId={sessionUser?.id} onSelect={user => openEditor(user.id)}/>
                        </PanelCard>
                        <PanelCard title="Roles">
                            <dl className={styles.roles}>
                                <dt>Administrador</dt>
                                <dd>{ROLE_DESCRIPTIONS[UserRole.ADMIN]}</dd>
                                <dt>Editor</dt>
                                <dd>{ROLE_DESCRIPTIONS[UserRole.EDITOR]}</dd>
                            </dl>
                        </PanelCard>
                    </div>

                    <div ref={editorRef} className={styles.editor}>
                        {isEditorOpen ? (
                            <UserEditor
                                key={selectedId}
                                user={selectedUser}
                                isCurrentUser={selectedUser?.id === sessionUser?.id}
                                confirm={confirm}
                                onSaved={handleSaved}
                                onDeleted={handleDeleted}
                                onClose={() => setSelectedId(null)}
                            />
                        ) : (
                            <p className={styles.placeholder}>Elige a alguien del equipo para editarlo, o invita a un usuario nuevo.</p>
                        )}
                    </div>
                </div>
            )}

            <ConfirmModal confirmState={confirmState} onConfirm={handleConfirm} onCancel={handleCancel}/>
        </div>
    );
};

export default UsersManager;

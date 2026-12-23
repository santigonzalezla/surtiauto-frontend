import {ChevronRight} from 'lucide-react';
import StatusPill from '@/app/components/admin/statuspill/StatusPill';
import {UserRole} from '@/app/interfaces/enums';
import {accessPill, buildInitials, describeLastLogin, roleBadge} from '@/lib/admin-users.util';
import type {PanelUser} from '@/app/interfaces/interfaces';
import styles from './userlist.module.css';

interface UserListProps
{
    users:         PanelUser[];
    selectedId:    string | null;
    currentUserId: string | undefined;
    onSelect:      (user: PanelUser) => void;
}

// Equipo del panel ("Usuarios y roles" del Figma de Configuración): toda la fila abre el editor
const UserList = ({users, selectedId, currentUserId, onSelect}: UserListProps) =>
(
    <ul className={styles.list} aria-label="Usuarios del panel">
        {users.map(user => (
            <li key={user.id} className={styles.row} data-selected={user.id === selectedId} data-inactive={!user.isActive}>
                <span className={styles.avatar} data-admin={user.role === UserRole.ADMIN} aria-hidden="true">{buildInitials(user)}</span>
                <span className={styles.text}>
                    <button type="button" className={styles.name} onClick={() => onSelect(user)} aria-current={user.id === selectedId ? 'true' : undefined}>
                        {user.firstName} {user.lastName}{user.id === currentUserId && <span className={styles.you}> · tú</span>}
                    </button>
                    <span className={styles.email}>{user.email}</span>
                    <span className={styles.login}>{describeLastLogin(user)}</span>
                </span>
                <span className={styles.pills}>
                    <StatusPill {...roleBadge(user.role)} hasDot={false}/>
                    <StatusPill {...accessPill(user)}/>
                </span>
                <ChevronRight className={styles.chevron} aria-hidden="true"/>
            </li>
        ))}
    </ul>
);

export default UserList;

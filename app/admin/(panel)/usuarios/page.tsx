import type {Metadata} from 'next';
import UsersManager from '@/app/components/admin/users/UsersManager';

export const metadata: Metadata = {title: 'Usuarios'};

export default function UsersPage()
{
    return <UsersManager/>;
}

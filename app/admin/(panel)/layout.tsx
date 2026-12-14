import type {Metadata} from 'next';
import type {ReactNode} from 'react';
import {AuthGuard} from '@/app/components/auth/AuthGuard';
import Sidebar from '@/app/components/admin/sidebar/Sidebar';
import styles from './panel.module.css';

export const metadata: Metadata = {
    title:  'Panel',
    robots: {index: false, follow: false},
};

export default function PanelLayout({children}: {children: ReactNode})
{
    return (
        <AuthGuard>
            <div className={styles.shell}>
                <Sidebar/>
                <main className={styles.main}>{children}</main>
            </div>
        </AuthGuard>
    );
}

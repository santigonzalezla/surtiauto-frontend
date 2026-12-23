'use client';

import PageHeader from '@/app/components/admin/pageheader/PageHeader';
import SettingsEditor from './SettingsEditor';
import {UserRole} from '@/app/interfaces/enums';
import type {PublicSettings} from '@/app/interfaces/interfaces';
import {useAuth} from '@/context/AuthContext';
import {useFetch} from '@/hooks/useFetch';
import styles from './settings.module.css';

// Admin · Configuración: carga la configuración y abre el editor cuando llega. Solo para administradores
// (el backend responde AUTH_003 a un editor al guardar).
const SettingsManager = () =>
{
    const {user: sessionUser} = useAuth();
    const isAdmin = sessionUser?.role === UserRole.ADMIN;
    const {data: settings, isLoading, error} = useFetch<PublicSettings>('setting', {auth: false, immediate: isAdmin});

    if (sessionUser && !isAdmin)
        return (
            <div className={styles.page}>
                <PageHeader title="Configuración" subtitle="Solo los administradores cambian la configuración de la tienda."/>
                <p className={styles.state}>Pídele a un administrador si necesitas cambiar el WhatsApp o los datos de la tienda.</p>
            </div>
        );

    if (error)                  return <p className={styles.state}>No pudimos cargar la configuración. Recarga la página en unos segundos.</p>;
    if (isLoading || !settings) return <p className={styles.state}>Cargando configuración…</p>;

    return <SettingsEditor settings={settings}/>;
};

export default SettingsManager;

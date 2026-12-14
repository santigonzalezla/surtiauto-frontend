'use client';

import {useEffect, useState} from 'react';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {ArrowUpRight, Layers, LayoutDashboard, ListFilter, LogOut, Menu, MessageCircle, Settings, ShoppingBag, Users, X} from 'lucide-react';
import Logo from '@/app/components/shared/logo/Logo';
import {useAuth} from '@/context/AuthContext';
import {useFetch} from '@/hooks/useFetch';
import {USER_ROLE_LABELS, UserRole, WhatsAppOrderStatus} from '@/app/interfaces/enums';
import type {Paginated, WhatsAppOrderSummary} from '@/app/interfaces/interfaces';
import {ORDERS_CHANGED_EVENT} from '@/lib/admin-orders.util';
import styles from './sidebar.module.css';

interface NavItem
{
    href:       string;
    label:      string;
    icon:       typeof LayoutDashboard;
    adminOnly?: boolean;
    showsPendingOrders?: boolean;
}

const NAV_ITEMS: NavItem[] = [
    {href: '/admin',            label: 'Dashboard',        icon: LayoutDashboard},
    {href: '/admin/productos',  label: 'Productos',        icon: ShoppingBag},
    {href: '/admin/categorias', label: 'Categorías',       icon: ListFilter},
    {href: '/admin/secciones',  label: 'Secciones',        icon: Layers},
    {href: '/admin/pedidos',    label: 'Pedidos WhatsApp', icon: MessageCircle, showsPendingOrders: true},
    {href: '/admin/usuarios',   label: 'Usuarios',         icon: Users,    adminOnly: true},
    {href: '/admin/configuracion', label: 'Configuración', icon: Settings, adminOnly: true},
];

const isItemActive = (pathname: string, href: string): boolean =>
    href === '/admin' ? pathname === '/admin' : pathname.startsWith(href);

// Menú del panel: fijo a la izquierda en escritorio; en móvil se abre con el botón de menú
const Sidebar = () =>
{
    const pathname          = usePathname();
    const {user, logout}    = useAuth();
    const [isOpen, setIsOpen] = useState(false);

    // Solo interesa el total de pendientes para el contador
    const {data: pendingOrders, execute: reloadPendingOrders} = useFetch<Paginated<WhatsAppOrderSummary>>(`admin/whatsapp-order?status=${WhatsAppOrderStatus.SENT}&limit=1`);
    const pendingCount = pendingOrders?.total ?? 0;

    // La bandeja de pedidos avisa cuando atiende o cancela uno: el contador se actualiza sin recargar
    useEffect(() =>
    {
        const handleOrdersChanged = () => { void reloadPendingOrders(); };
        window.addEventListener(ORDERS_CHANGED_EVENT, handleOrdersChanged);
        return () => window.removeEventListener(ORDERS_CHANGED_EVENT, handleOrdersChanged);
    }, [reloadPendingOrders]);

    const isAdmin      = user?.role === UserRole.ADMIN;
    const visibleItems = NAV_ITEMS.filter(navItem => !navItem.adminOnly || isAdmin);
    const fullName     = user ? `${user.firstName} ${user.lastName}`.trim() : '';

    return (
        <aside className={styles.sidebar} data-open={isOpen}>
            <div className={styles.top}>
                <Logo tone="dark" href="/admin"/>
                <button type="button" className={styles.menuButton} onClick={() => setIsOpen(!isOpen)} aria-expanded={isOpen} aria-controls="admin-nav" aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}>
                    {isOpen ? <X/> : <Menu/>}
                </button>
            </div>

            <div id="admin-nav" className={styles.body}>
                <nav aria-label="Panel">
                    <p className={styles.groupLabel}>Gestión</p>
                    <ul className={styles.list}>
                        {visibleItems.map(navItem =>
                        {
                            const Icon     = navItem.icon;
                            const isActive = isItemActive(pathname, navItem.href);
                            return (
                                <li key={navItem.href}>
                                    <Link href={navItem.href} className={styles.link} aria-current={isActive ? 'page' : undefined} onClick={() => setIsOpen(false)}>
                                        <Icon className={styles.icon} aria-hidden="true"/>
                                        <span>{navItem.label}</span>
                                        {navItem.showsPendingOrders && pendingCount > 0 && (
                                            <span className={styles.badge} aria-label={`${pendingCount} pendientes`}>{pendingCount}</span>
                                        )}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <div className={styles.footer}>
                    <Link href="/" className={styles.storeLink} target="_blank">
                        <ArrowUpRight aria-hidden="true"/>
                        Ver tienda
                    </Link>
                    {user && (
                        <div className={styles.profile}>
                            <span className={styles.avatar} aria-hidden="true">{user.firstName.charAt(0)}</span>
                            <span className={styles.profileText}>
                                <span className={styles.profileName}>{fullName}</span>
                                <span className={styles.profileRole}>Rol: {USER_ROLE_LABELS[user.role]}</span>
                            </span>
                            <button type="button" className={styles.logout} onClick={() => void logout()} aria-label="Cerrar sesión" title="Cerrar sesión">
                                <LogOut aria-hidden="true"/>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;

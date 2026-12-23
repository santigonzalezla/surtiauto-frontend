'use client';

import {createContext, useCallback, useContext, useSyncExternalStore, type ReactNode} from 'react';
import type {WhatsAppSettings} from '@/app/interfaces/interfaces';
import {findAfterHoursNotice} from '@/lib/store-settings.util';

interface StoreSettingsContextType
{
    whatsapp: WhatsAppSettings;
}

const StoreSettingsContext = createContext<StoreSettingsContextType | undefined>(undefined);

// StoreShell (servidor) lee la configuración y la pasa aquí para los componentes cliente (carrito, compra)
export const StoreSettingsProvider = ({whatsapp, children}: StoreSettingsContextType & {children: ReactNode}) =>
    <StoreSettingsContext.Provider value={{whatsapp}}>{children}</StoreSettingsContext.Provider>;

export const useStoreSettings = () =>
{
    const context = useContext(StoreSettingsContext);
    if (!context) throw new Error('useStoreSettings debe usarse dentro de StoreSettingsProvider');
    return context;
};

// El reloj como fuente externa: avisa cada minuto para que el aviso aparezca si cierran mientras el cliente mira
const CLOCK_TICK_MS = 60_000;
const subscribeToClock = (onTick: () => void) =>
{
    const intervalId = window.setInterval(onTick, CLOCK_TICK_MS);
    return () => window.clearInterval(intervalId);
};

// Aviso "fuera de horario". En el servidor es null (no sabe la hora en que el cliente mira); en el navegador
// se calcula con la hora de Colombia
export const useAfterHoursNotice = (): string | null =>
{
    const {whatsapp} = useStoreSettings();
    const readNotice = useCallback(() => findAfterHoursNotice(whatsapp), [whatsapp]);
    return useSyncExternalStore(subscribeToClock, readNotice, () => null);
};

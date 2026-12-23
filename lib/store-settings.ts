import 'server-only';
import {cache} from 'react';
import type {PublicSettings} from '@/app/interfaces/interfaces';
import {apiGet} from './api';
import {resolveStoreSettings, type StoreSettings} from './store-settings.util';

// Configuración de la tienda para server components. cache() la pide una vez por render aunque la usen
// el marco, la página y varios componentes; el tag 'settings' la refresca cuando el admin guarda.
export const getStoreSettings = cache(async (): Promise<StoreSettings> =>
    resolveStoreSettings(await apiGet<PublicSettings>('setting', {tags: ['settings']})));

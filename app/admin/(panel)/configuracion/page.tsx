import type {Metadata} from 'next';
import SettingsManager from '@/app/components/admin/settings/SettingsManager';

export const metadata: Metadata = {title: 'Configuración'};

export default function SettingsPage()
{
    return <SettingsManager/>;
}

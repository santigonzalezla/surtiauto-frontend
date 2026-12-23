import PanelCard from '@/app/components/admin/panelcard/PanelCard';
import TextField from '@/app/components/ui/textfield/TextField';
import Toggle from '@/app/components/ui/toggle/Toggle';
import type {SettingsForm} from '@/lib/admin-settings.util';
import styles from './settings.module.css';

interface StoreNoticesCardProps
{
    announcementBar:      SettingsForm['announcementBar'];
    shippingNotice:       SettingsForm['shippingNotice'];
    onAnnouncementChange: (value: SettingsForm['announcementBar']) => void;
    onShippingChange:     (value: SettingsForm['shippingNotice']) => void;
    fieldError:           (fieldPath: string) => string | undefined;
}

// Avisos de la tienda: la barra superior (una línea, en todas las páginas) y el texto de envíos
const StoreNoticesCard = ({announcementBar, shippingNotice, onAnnouncementChange, onShippingChange, fieldError}: StoreNoticesCardProps) =>
(
    <PanelCard title="Avisos de la tienda">
        <div className={styles.fields}>
            <Toggle
                label="Barra superior"
                description={announcementBar.isActive ? 'Se ve arriba en todas las páginas' : 'Apagada: se muestra el mensaje por defecto de precio mayorista'}
                isOn={announcementBar.isActive}
                onChange={isOn => onAnnouncementChange({...announcementBar, isActive: isOn})}
            />
            <TextField
                label="Texto de la barra"
                maxLength={120}
                value={announcementBar.text}
                onChange={changeEvent => onAnnouncementChange({...announcementBar, text: changeEvent.target.value})}
                placeholder="Precio mayorista desde 4 unidades · aplica a todo el catálogo"
                hint={`${announcementBar.text.trim().length}/120`}
                error={fieldError('announcementBar.text')}
            />
            <TextField
                label="Aviso de envíos"
                isMultiline
                rows={3}
                maxLength={300}
                value={shippingNotice.text}
                onChange={changeEvent => onShippingChange({text: changeEvent.target.value})}
                placeholder="Enviamos a toda Colombia. El costo se confirma por WhatsApp antes de pagar."
                error={fieldError('shippingNotice.text')}
            />
        </div>
    </PanelCard>
);

export default StoreNoticesCard;

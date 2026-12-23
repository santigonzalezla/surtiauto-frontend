import PanelCard from '@/app/components/admin/panelcard/PanelCard';
import TextField from '@/app/components/ui/textfield/TextField';
import type {SettingsCardProps} from './SettingsEditor';
import styles from './settings.module.css';

const NETWORKS = [
    {field: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/surtiauto'},
    {field: 'facebook',  label: 'Facebook',  placeholder: 'https://facebook.com/surtiauto'},
    {field: 'tiktok',    label: 'TikTok',    placeholder: 'https://tiktok.com/@surtiauto'},
] as const;

// Redes: van en los datos estructurados de la tienda (sameAs) para que Google relacione los perfiles
const SocialLinksCard = ({value: socialLinks, onChange, fieldError}: SettingsCardProps<'socialLinks'>) =>
(
    <PanelCard title="Redes sociales" subtitle="Deja vacía la que no uses">
        <div className={styles.fields}>
            {NETWORKS.map(network => (
                <TextField
                    key={network.field}
                    label={network.label}
                    type="url"
                    inputMode="url"
                    maxLength={200}
                    value={socialLinks[network.field]}
                    onChange={changeEvent => onChange({...socialLinks, [network.field]: changeEvent.target.value})}
                    placeholder={network.placeholder}
                    error={fieldError(`socialLinks.${network.field}`)}
                />
            ))}
        </div>
    </PanelCard>
);

export default SocialLinksCard;

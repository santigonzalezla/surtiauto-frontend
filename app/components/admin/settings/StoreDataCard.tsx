import PanelCard from '@/app/components/admin/panelcard/PanelCard';
import TextField from '@/app/components/ui/textfield/TextField';
import type {SettingsCardProps} from './SettingsEditor';
import styles from './settings.module.css';

// Datos del comercio: salen en el pie de página, Contacto y los textos legales (Ley 1480, art. 50).
// Mientras estén vacíos, la tienda muestra el dato pendiente entre corchetes.
const StoreDataCard = ({value: storeInfo, onChange, fieldError}: SettingsCardProps<'storeInfo'>) =>
{
    const textField = (field: keyof typeof storeInfo, label: string, extraProps: {type?: string; maxLength: number; placeholder?: string; isMono?: boolean}) => (
        <TextField
            label={label}
            value={storeInfo[field]}
            onChange={changeEvent => onChange({...storeInfo, [field]: changeEvent.target.value})}
            error={fieldError(`storeInfo.${field}`)}
            autoComplete="off"
            {...extraProps}
        />
    );

    return (
        <PanelCard title="Datos de la tienda" subtitle="Se muestran en el pie de página, Contacto y los textos legales">
            <div className={styles.fields}>
                <div className={styles.row}>
                    {textField('name', 'Nombre comercial', {maxLength: 80, placeholder: 'Surtiauto by Palermo'})}
                    {textField('taxId', 'NIT', {maxLength: 15, placeholder: '900.123.456-7', isMono: true})}
                </div>
                {textField('legalName', 'Razón social', {maxLength: 120, placeholder: 'Como aparece en el RUT'})}
                <div className={styles.row}>
                    {textField('address', 'Dirección', {maxLength: 160})}
                    {textField('city', 'Ciudad', {maxLength: 80})}
                </div>
                <div className={styles.row}>
                    {textField('email', 'Correo de atención', {type: 'email', maxLength: 160})}
                    {textField('privacyEmail', 'Correo para datos personales', {type: 'email', maxLength: 160})}
                </div>
            </div>
        </PanelCard>
    );
};

export default StoreDataCard;

'use client';

import {useEffect, useState, type FormEvent} from 'react';
import PageHeader from '@/app/components/admin/pageheader/PageHeader';
import Button from '@/app/components/ui/button/Button';
import StoreDataCard from './StoreDataCard';
import StoreNoticesCard from './StoreNoticesCard';
import SocialLinksCard from './SocialLinksCard';
import TeamCard from './TeamCard';
import WhatsAppCard from './WhatsAppCard';
import type {PublicSettings} from '@/app/interfaces/interfaces';
import {useFetch} from '@/hooks/useFetch';
import {notify, notifyApiError} from '@/lib/notify';
import {
    buildSettingsForm, buildSettingValues, findChangedKeys, SETTING_KEY_LABELS, toSettingsErrors, validateSettingsForm,
    type SettingKey, type SettingsErrors, type SettingsForm,
} from '@/lib/admin-settings.util';
import styles from './settings.module.css';

const FORM_ID = 'settings-form';

// Lo que recibe cada tarjeta: su parte del formulario, cómo cambiarla y el error de un campo por su ruta
export interface SettingsCardProps<Key extends SettingKey>
{
    value:      SettingsForm[Key];
    onChange:   (value: SettingsForm[Key]) => void;
    fieldError: (fieldPath: string) => string | undefined;
}

// Formulario de Configuración (Figma Admin · Configuración): un solo "Guardar cambios" que envía solo las claves
// que cambiaron. Si una falla, las anteriores ya quedaron guardadas y el error se marca en su campo.
const SettingsEditor = ({settings}: {settings: PublicSettings}) =>
{
    const [form,       setForm]       = useState<SettingsForm>(() => buildSettingsForm(settings));
    const [savedForm,  setSavedForm]  = useState<SettingsForm>(form);
    const [errors,     setErrors]     = useState<SettingsErrors>({});
    const [failedKey,  setFailedKey]  = useState<SettingKey | null>(null);
    const [isSaving,   setIsSaving]   = useState(false);

    const {execute: saveSetting, error: saveError} = useFetch<{key: string}>('setting', {method: 'PATCH', immediate: false});

    const changedKeys  = findChangedKeys(form, savedForm);
    const serverErrors = saveError?.code === 'VAL_001' && failedKey ? toSettingsErrors(failedKey, saveError) : {};
    const fieldError   = (fieldPath: string) => errors[fieldPath] ?? serverErrors[fieldPath];

    useEffect(() => { if (saveError && saveError.code !== 'VAL_001') notifyApiError(saveError); }, [saveError]);

    const updateSection = <Key extends SettingKey>(key: Key) => (value: SettingsForm[Key]) =>
        setForm(currentForm => ({...currentForm, [key]: value}));

    const handleSubmit = async (submitEvent: FormEvent<HTMLFormElement>) =>
    {
        submitEvent.preventDefault();
        const formErrors = validateSettingsForm(form);
        setErrors(formErrors);
        setFailedKey(null);
        if (Object.keys(formErrors).length > 0) return notify.error('Revisa los campos marcados', 'No se guardó ningún cambio.');

        const settingValues = buildSettingValues(form);
        setIsSaving(true);
        for (const key of changedKeys)
        {
            const savedSetting = await saveSetting({body: {value: settingValues[key]}}, `setting/${key}`);
            if (!savedSetting)
            {
                setFailedKey(key);
                setIsSaving(false);
                return notify.error(`No se guardó: ${SETTING_KEY_LABELS[key]}`, 'Revisa el campo marcado. Lo anterior sí quedó guardado.');
            }
            setSavedForm(currentSaved => ({...currentSaved, [key]: form[key]}));
        }
        setIsSaving(false);
        notify.success('Configuración guardada', 'La tienda se actualiza en unos segundos.');
    };

    const hasChanges = changedKeys.length > 0;

    return (
        <div className={styles.page}>
            <PageHeader
                title="Configuración"
                subtitle={hasChanges ? `Cambios sin guardar en ${changedKeys.map(key => SETTING_KEY_LABELS[key]).join(', ')}` : 'WhatsApp de ventas, datos del comercio y avisos de la tienda'}
                actions={
                    <Button type="submit" form={FORM_ID} variant="dark" isDisabled={!hasChanges || isSaving}>
                        {isSaving ? 'Guardando…' : 'Guardar cambios'}
                    </Button>
                }
            />

            <form id={FORM_ID} className={styles.content} onSubmit={handleSubmit} noValidate>
                <div className={styles.column}>
                    <WhatsAppCard value={form.whatsapp} onChange={updateSection('whatsapp')} fieldError={fieldError}/>
                    <StoreDataCard value={form.storeInfo} onChange={updateSection('storeInfo')} fieldError={fieldError}/>
                </div>
                <div className={styles.column}>
                    <StoreNoticesCard
                        announcementBar={form.announcementBar}
                        shippingNotice={form.shippingNotice}
                        onAnnouncementChange={updateSection('announcementBar')}
                        onShippingChange={updateSection('shippingNotice')}
                        fieldError={fieldError}
                    />
                    <SocialLinksCard value={form.socialLinks} onChange={updateSection('socialLinks')} fieldError={fieldError}/>
                    <TeamCard/>
                </div>
            </form>
        </div>
    );
};

export default SettingsEditor;

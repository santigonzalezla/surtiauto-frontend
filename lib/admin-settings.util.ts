import type {ApiError} from '@/app/interfaces/api-error';
import type {PublicSettings, SocialLinks, StoreInfo, WhatsAppSettings} from '@/app/interfaces/interfaces';
import {DEFAULT_WHATSAPP_SETTINGS} from './store-settings.util';

// ─── FORMULARIO DE CONFIGURACIÓN ───────────────────────────────────────────────
// Una pantalla, cinco claves del backend (PATCH /setting/:key). Solo se envían las que cambiaron.

export type SettingKey = 'whatsapp' | 'storeInfo' | 'socialLinks' | 'announcementBar' | 'shippingNotice';

export interface SettingsForm
{
    whatsapp:        WhatsAppSettings & {localNumber: string};   // el número se edita sin el 57
    storeInfo:       Required<StoreInfo>;
    socialLinks:     Required<SocialLinks>;
    announcementBar: {text: string; isActive: boolean};
    shippingNotice:  {text: string};
}

// Errores por campo con la ruta del valor: "whatsapp.number", "whatsapp.schedule.opensAt", "storeInfo.taxId"
export type SettingsErrors = Record<string, string>;

const COUNTRY_CODE = '57';

export const ORDER_TEMPLATE_VARIABLES = ['{items}', '{total}', '{pedido}', '{nota}'];

export const buildSettingsForm = (settings: PublicSettings | null): SettingsForm =>
{
    const whatsapp  = settings?.whatsapp ?? DEFAULT_WHATSAPP_SETTINGS;
    const storeInfo = settings?.storeInfo ?? {};
    return {
        whatsapp:        {...whatsapp, localNumber: whatsapp.number.replace(new RegExp(`^${COUNTRY_CODE}`), '')},
        storeInfo:       {
            name:         storeInfo.name ?? '',
            legalName:    storeInfo.legalName ?? '',
            taxId:        storeInfo.taxId ?? '',
            address:      storeInfo.address ?? '',
            city:         storeInfo.city ?? '',
            email:        storeInfo.email ?? '',
            privacyEmail: storeInfo.privacyEmail ?? '',
        },
        socialLinks:     {
            instagram: settings?.socialLinks?.instagram ?? '',
            facebook:  settings?.socialLinks?.facebook ?? '',
            tiktok:    settings?.socialLinks?.tiktok ?? '',
        },
        announcementBar: {text: settings?.announcementBar?.text ?? '', isActive: settings?.announcementBar?.isActive ?? false},
        shippingNotice:  {text: settings?.shippingNotice?.text ?? ''},
    };
};

// Quita los campos vacíos: el backend los toma como "no configurado" (y la tienda usa el dato pendiente)
const withoutEmptyFields = <Value extends Record<string, string>>(fields: Value): Partial<Value> =>
    Object.fromEntries(Object.entries(fields).map(([field, value]) => [field, value.trim()]).filter(([, value]) => value)) as Partial<Value>;

// El cuerpo de cada PATCH, tal como lo valida el backend (dto/setting-values.dto.ts)
export const buildSettingValues = (form: SettingsForm): Record<SettingKey, Record<string, unknown>> =>
{
    const {localNumber, ...whatsapp} = form.whatsapp;
    return {
        whatsapp:        {
            ...whatsapp,
            number:           `${COUNTRY_CODE}${localNumber.replace(/\D/g, '')}`,
            schedule:         {...whatsapp.schedule, days: [...whatsapp.schedule.days].sort((first, second) => first - second)},
            orderTemplate:    whatsapp.orderTemplate.trim(),
            helpTemplate:     whatsapp.helpTemplate.trim(),
            afterHoursNotice: {...whatsapp.afterHoursNotice, text: whatsapp.afterHoursNotice.text.trim()},
        },
        storeInfo:       withoutEmptyFields(form.storeInfo),
        socialLinks:     withoutEmptyFields(form.socialLinks),
        announcementBar: {text: form.announcementBar.text.trim(), isActive: form.announcementBar.isActive},
        shippingNotice:  {text: form.shippingNotice.text.trim()},
    };
};

export const findChangedKeys = (form: SettingsForm, savedForm: SettingsForm): SettingKey[] =>
{
    const currentValues = buildSettingValues(form);
    const savedValues   = buildSettingValues(savedForm);
    return (Object.keys(currentValues) as SettingKey[]).filter(key => JSON.stringify(currentValues[key]) !== JSON.stringify(savedValues[key]));
};

// ─── VALIDACIÓN (mismas reglas del backend, para marcar el campo antes de enviar) ───

const EMAIL_PATTERN  = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HTTPS_PATTERN  = /^https:\/\/[^\s]+\.[^\s]+$/;
const TAX_ID_PATTERN = /^[\d.]{6,15}-?\d?$/;

export const validateSettingsForm = (form: SettingsForm): SettingsErrors =>
{
    const errors: SettingsErrors = {};
    const {whatsapp, storeInfo, socialLinks} = form;

    if (!/^\d{10}$/.test(whatsapp.localNumber.replace(/\D/g, ''))) errors['whatsapp.number'] = 'Escribe los 10 dígitos del celular, sin el 57.';
    if (whatsapp.schedule.days.length === 0) errors['whatsapp.schedule.days'] = 'Elige al menos un día de atención.';
    if (whatsapp.schedule.opensAt >= whatsapp.schedule.closesAt) errors['whatsapp.schedule.closesAt'] = 'La hora de cierre debe ser después de la apertura.';
    if (!whatsapp.orderTemplate.includes('{items}') || !whatsapp.orderTemplate.includes('{total}')) errors['whatsapp.orderTemplate'] = 'Debe incluir {items} y {total}: ahí van los productos y el total.';
    if (whatsapp.orderTemplate.length > 600) errors['whatsapp.orderTemplate'] = 'Máximo 600 caracteres.';
    if (!whatsapp.helpTemplate.includes('{producto}')) errors['whatsapp.helpTemplate'] = 'Debe incluir {producto}: ahí va la referencia que mira el cliente.';
    if (whatsapp.afterHoursNotice.isActive && !whatsapp.afterHoursNotice.text.trim()) errors['whatsapp.afterHoursNotice.text'] = 'Escribe el aviso que verá el cliente.';

    if (storeInfo.taxId.trim() && !TAX_ID_PATTERN.test(storeInfo.taxId.trim())) errors['storeInfo.taxId'] = 'Escribe el NIT con números (900.123.456-7).';
    (['email', 'privacyEmail'] as const).forEach(field =>
    {
        if (storeInfo[field].trim() && !EMAIL_PATTERN.test(storeInfo[field].trim())) errors[`storeInfo.${field}`] = 'Escribe un correo válido.';
    });
    (Object.keys(socialLinks) as (keyof SocialLinks)[]).forEach(network =>
    {
        if (socialLinks[network].trim() && !HTTPS_PATTERN.test(socialLinks[network].trim())) errors[`socialLinks.${network}`] = 'Pega el enlace completo, con https://';
    });

    if (form.announcementBar.isActive && !form.announcementBar.text.trim()) errors['announcementBar.text'] = 'Escribe el texto o apaga la barra.';
    if (form.announcementBar.text.trim().length > 120) errors['announcementBar.text'] = 'Máximo 120 caracteres: la barra es de una sola línea.';
    return errors;
};

// VAL_001 del backend trae "value.schedule.opensAt": se le antepone la clave para ubicar el campo
export const toSettingsErrors = (key: SettingKey, apiError: ApiError | null): SettingsErrors =>
    Object.fromEntries((apiError?.errors ?? []).map(fieldError => [`${key}.${fieldError.field.replace(/^value\./, '')}`, fieldError.messages[0] ?? '']));

export const SETTING_KEY_LABELS: Record<SettingKey, string> = {
    whatsapp:        'WhatsApp de ventas',
    storeInfo:       'Datos de la tienda',
    socialLinks:     'Redes sociales',
    announcementBar: 'Barra superior',
    shippingNotice:  'Aviso de envíos',
};

import {describe, expect, it} from 'vitest';
import {buildSettingsForm, buildSettingValues, findChangedKeys, toSettingsErrors, validateSettingsForm} from './admin-settings.util';
import {DEFAULT_WHATSAPP_SETTINGS} from './store-settings.util';

const savedSettings = {
    whatsapp:        {...DEFAULT_WHATSAPP_SETTINGS, number: '573001112233'},
    storeInfo:       {name: 'Surtiauto', taxId: '900.123.456-7'},
    announcementBar: {text: 'Envíos gratis en Bogotá', isActive: true},
};

describe('admin-settings.util', () =>
{
    it('arma el formulario con el número sin indicativo y los campos vacíos en blanco', () =>
    {
        const form = buildSettingsForm(savedSettings);
        expect(form.whatsapp.localNumber).toBe('3001112233');
        expect(form.storeInfo).toMatchObject({name: 'Surtiauto', legalName: '', email: ''});
        expect(form.shippingNotice.text).toBe('');
        expect(buildSettingsForm(null).whatsapp.schedule).toEqual(DEFAULT_WHATSAPP_SETTINGS.schedule);
    });

    it('envía el número con 57, los días en orden y sin los campos vacíos', () =>
    {
        const form   = buildSettingsForm(savedSettings);
        const values = buildSettingValues({
            ...form,
            whatsapp:  {...form.whatsapp, localNumber: '310 999 8877', schedule: {...form.whatsapp.schedule, days: [6, 1, 3]}},
            storeInfo: {...form.storeInfo, city: '  Bogotá ', email: '   '},
        });
        expect(values.whatsapp).toMatchObject({number: '573109998877', schedule: {days: [1, 3, 6]}});
        expect(values.whatsapp).not.toHaveProperty('localNumber');
        expect(values.storeInfo).toEqual({name: 'Surtiauto', taxId: '900.123.456-7', city: 'Bogotá'});
    });

    it('solo marca como cambiadas las claves que de verdad cambiaron', () =>
    {
        const savedForm = buildSettingsForm(savedSettings);
        expect(findChangedKeys(savedForm, savedForm)).toEqual([]);
        expect(findChangedKeys({...savedForm, storeInfo: {...savedForm.storeInfo, name: 'Surtiauto '}}, savedForm)).toEqual([]);   // espacios no cuentan
        expect(findChangedKeys({...savedForm, announcementBar: {...savedForm.announcementBar, isActive: false}, shippingNotice: {text: 'Envíos en 48 h'}}, savedForm))
            .toEqual(['announcementBar', 'shippingNotice']);
    });

    it('valida con las reglas del backend', () =>
    {
        const form = buildSettingsForm(savedSettings);
        expect(validateSettingsForm(form)).toEqual({});

        const errors = validateSettingsForm({
            ...form,
            whatsapp:        {
                ...form.whatsapp,
                localNumber:      '300',
                schedule:         {days: [], opensAt: '18:00', closesAt: '08:00'},
                orderTemplate:    'Hola, mi pedido',
                helpTemplate:     'Ayuda',
                afterHoursNotice: {isActive: true, text: ' '},
            },
            storeInfo:       {...form.storeInfo, taxId: 'abc', privacyEmail: 'datos@'},
            socialLinks:     {...form.socialLinks, instagram: 'instagram.com/surtiauto'},
            announcementBar: {text: '', isActive: true},
        });
        expect(Object.keys(errors).sort()).toEqual([
            'announcementBar.text', 'socialLinks.instagram', 'storeInfo.privacyEmail', 'storeInfo.taxId', 'whatsapp.afterHoursNotice.text',
            'whatsapp.helpTemplate', 'whatsapp.number', 'whatsapp.orderTemplate', 'whatsapp.schedule.closesAt', 'whatsapp.schedule.days',
        ]);
    });

    it('ubica los errores del backend en el campo de su clave', () =>
    {
        const apiError = {statusCode: 400, code: 'VAL_001', message: 'Revisa los datos', errors: [{field: 'value.schedule.opensAt', messages: ['Usa el formato 24 h (08:00).']}]};
        expect(toSettingsErrors('whatsapp', apiError)).toEqual({'whatsapp.schedule.opensAt': 'Usa el formato 24 h (08:00).'});
        expect(toSettingsErrors('whatsapp', null)).toEqual({});
    });
});

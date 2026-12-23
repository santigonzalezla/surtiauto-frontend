import {describe, expect, it} from 'vitest';
import {
    DEFAULT_WHATSAPP_SETTINGS, describeSchedule, fillHelpTemplate, fillOrderTemplate, findAfterHoursNotice, formatHour, isWithinSchedule,
    resolveStoreSettings,
} from './store-settings.util';

const weekdaySchedule = {days: [1, 2, 3, 4, 5, 6], opensAt: '08:00', closesAt: '18:00'};

describe('store-settings.util', () =>
{
    it('sin configuración usa los valores por defecto y los datos pendientes entre corchetes', () =>
    {
        const storeSettings = resolveStoreSettings(null);
        expect(storeSettings.whatsapp).toEqual(DEFAULT_WHATSAPP_SETTINGS);
        expect(storeSettings.business.taxId).toBe('[NIT]');
        expect(storeSettings.announcement).toBeUndefined();

        const configured = resolveStoreSettings({
            storeInfo:       {legalName: 'Palermo S.A.S.', taxId: ' 900.123.456-7 ', city: ''},
            announcementBar: {text: 'Envíos gratis', isActive: false},
        });
        expect(configured.business).toMatchObject({legalName: 'Palermo S.A.S.', taxId: '900.123.456-7', city: '[Ciudad]'});
        expect(configured.announcement).toBeUndefined();   // apagada no se muestra
    });

    it('describe el horario en palabras', () =>
    {
        expect(formatHour('08:00')).toBe('8:00 a. m.');
        expect(formatHour('12:30')).toBe('12:30 p. m.');
        expect(formatHour('00:15')).toBe('12:15 a. m.');
        expect(describeSchedule(weekdaySchedule)).toBe('Lun a Sáb · 8:00 a. m. – 6:00 p. m.');
        expect(describeSchedule({...weekdaySchedule, days: [5, 1, 3]})).toBe('Lun, Mié y Vie · 8:00 a. m. – 6:00 p. m.');
        expect(describeSchedule({...weekdaySchedule, days: [1, 2, 3, 4, 5, 6, 7]})).toMatch(/^Todos los días/);
        expect(describeSchedule({...weekdaySchedule, days: []})).toBe('Sin horario de atención');
    });

    it('sabe si se está atendiendo, siempre en hora de Colombia (UTC−5)', () =>
    {
        // Miércoles 23/12/2026: 9:00 en Bogotá son las 14:00 UTC
        expect(isWithinSchedule(weekdaySchedule, new Date('2026-12-23T14:00:00Z'))).toBe(true);
        expect(isWithinSchedule(weekdaySchedule, new Date('2026-12-23T12:59:00Z'))).toBe(false);   // 7:59
        expect(isWithinSchedule(weekdaySchedule, new Date('2026-12-23T23:00:00Z'))).toBe(false);   // 18:00 ya cerró
        expect(isWithinSchedule(weekdaySchedule, new Date('2026-12-27T15:00:00Z'))).toBe(false);   // domingo

        const whatsapp = {...DEFAULT_WHATSAPP_SETTINGS, schedule: weekdaySchedule, afterHoursNotice: {isActive: true, text: 'Te respondemos mañana'}};
        expect(findAfterHoursNotice(whatsapp, new Date('2026-12-27T15:00:00Z'))).toBe('Te respondemos mañana');
        expect(findAfterHoursNotice(whatsapp, new Date('2026-12-23T14:00:00Z'))).toBeNull();
        expect(findAfterHoursNotice({...whatsapp, afterHoursNotice: {isActive: false, text: 'x'}}, new Date('2026-12-27T15:00:00Z'))).toBeNull();
    });

    it('llena las plantillas como el backend', () =>
    {
        expect(fillHelpTemplate(DEFAULT_WHATSAPP_SETTINGS.helpTemplate, 'Pastillas Bosch (PAS-12)')).toBe('Hola, necesito ayuda para encontrar la referencia de: Pastillas Bosch (PAS-12)');

        const withoutNote = fillOrderTemplate(DEFAULT_WHATSAPP_SETTINGS.orderTemplate, {itemsText: '• 2 x Filtro', totalText: '$ 36.000'});
        expect(withoutNote).toBe('Hola, quiero hacer este pedido (#SA-…):\n\n• 2 x Filtro\n\nTotal: $ 36.000');
        expect(fillOrderTemplate(DEFAULT_WHATSAPP_SETTINGS.orderTemplate, {itemsText: '• 2 x Filtro', totalText: '$ 36.000', note: 'Placa ABC123'})).toMatch(/Nota: Placa ABC123$/);
    });
});

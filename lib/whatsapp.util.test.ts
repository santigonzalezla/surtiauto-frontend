import {buildWhatsAppLink, formatPhoneForDisplay} from './whatsapp.util';

describe('whatsapp.util', () =>
{
    it('muestra el número sin indicativo y agrupado', () =>
    {
        expect(formatPhoneForDisplay('573001112233')).toBe('300 111 2233');
    });

    it('arma el enlace con el número de la configuración y el mensaje codificado', () =>
    {
        expect(buildWhatsAppLink('573109998877')).toBe('https://wa.me/573109998877');
        expect(buildWhatsAppLink('573109998877', 'Hola & chao')).toBe('https://wa.me/573109998877?text=Hola%20%26%20chao');
    });
});

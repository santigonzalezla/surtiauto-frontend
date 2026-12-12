import {formatPhoneForDisplay} from './whatsapp.util';

describe('whatsapp.util', () =>
{
    it('muestra el número sin indicativo y agrupado', () =>
    {
        expect(formatPhoneForDisplay('573001112233')).toBe('300 111 2233');
    });
});

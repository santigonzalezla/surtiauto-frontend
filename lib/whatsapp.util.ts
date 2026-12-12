import {WHATSAPP_NUMBER} from './constants';

// Enlace al chat de ventas con un mensaje opcional ya escrito
export const buildWhatsAppLink = (message?: string): string =>
    `https://wa.me/${WHATSAPP_NUMBER}${message ? `?text=${encodeURIComponent(message)}` : ''}`;

// 573001112233 → "300 111 2233"
export const formatPhoneForDisplay = (phoneNumber: string): string =>
{
    const localNumber = phoneNumber.replace(/^57/, '');
    return localNumber.replace(/^(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3');
};

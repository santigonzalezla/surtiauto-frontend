// Enlace al chat de ventas con un mensaje opcional ya escrito. El número sale de la configuración
// (getStoreSettings en el servidor, useStoreSettings en el cliente)
export const buildWhatsAppLink = (phoneNumber: string, message?: string): string =>
    `https://wa.me/${phoneNumber}${message ? `?text=${encodeURIComponent(message)}` : ''}`;

// 573001112233 → "300 111 2233"
export const formatPhoneForDisplay = (phoneNumber: string): string =>
{
    const localNumber = phoneNumber.replace(/^57/, '');
    return localNumber.replace(/^(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3');
};

// Funciones globales que crean el script de consentimiento (gtag) y Clarity al cargar por GTM
declare global
{
    interface Window
    {
        dataLayer?: unknown[];
        gtag?:      (...gtagArguments: unknown[]) => void;
        clarity?:   (...clarityArguments: unknown[]) => void;
    }
}

export {};

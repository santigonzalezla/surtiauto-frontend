// Forma única de los errores de la API (skill error-codes). El texto lo define el backend.
export interface ApiError
{
    statusCode: number;
    code:       string;
    message:    string;
    details?:   Record<string, string | number>;
    errors?:    {field: string; messages: string[]}[];
}

export const GENERIC_API_ERROR: ApiError = {
    statusCode: 500,
    code:       'SRV_000',
    message:    'Algo salió mal. Intenta de nuevo en unos minutos.',
};

export const NETWORK_API_ERROR: ApiError = {
    statusCode: 0,
    code:       'SRV_002',
    message:    'No pudimos conectar con la tienda. Revisa tu conexión e intenta de nuevo.',
};

const isApiErrorShape = (source: unknown): source is ApiError =>
    typeof source === 'object' && source !== null && 'code' in source && 'message' in source;

// Normaliza cualquier cosa (respuesta del backend, error de red, ApiError ya armado) a ApiError
export const toApiError = (source: unknown, fallbackStatus = 500): ApiError =>
{
    if (isApiErrorShape(source))   return source;
    if (source instanceof TypeError) return NETWORK_API_ERROR;
    return {...GENERIC_API_ERROR, statusCode: fallbackStatus};
};

// Mensajes de un campo cuando el código es VAL_001: {email: 'Correo inválido.'}
export const toFieldErrors = (apiError: ApiError | null): Record<string, string> =>
    Object.fromEntries((apiError?.errors ?? []).map(fieldError => [fieldError.field, fieldError.messages[0] ?? '']));

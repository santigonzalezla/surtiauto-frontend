import {UserRole} from '@/app/interfaces/enums';
import type {InvitationDelivery, PanelUser} from '@/app/interfaces/interfaces';
import {formatTimeAgo} from './admin-format.util';
import {formatDate} from './format';

// ─── CONTRASEÑA INICIAL ────────────────────────────────────────────────────────
// Para "Crear con contraseña" (o restablecer): el administrador se la pasa a la persona por un chat privado.
// Sin caracteres que se confunden al dictarla (0/O, 1/l/I).

const LETTERS = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ';
const DIGITS  = '23456789';
export const GENERATED_PASSWORD_LENGTH = 16;

type RandomFill = (values: Uint32Array) => Uint32Array;
const browserRandomFill: RandomFill = values => crypto.getRandomValues(values);

// Siempre con letras y números (la regla del backend), al azar criptográfico
export const generatePassword = (randomFill: RandomFill = browserRandomFill): string =>
{
    const randomValues = randomFill(new Uint32Array(GENERATED_PASSWORD_LENGTH));
    const alphabet     = LETTERS + DIGITS;
    const characters   = [...randomValues].map(randomValue => alphabet[randomValue % alphabet.length]);
    characters[randomValues[0] % (GENERATED_PASSWORD_LENGTH - 1)] = DIGITS[randomValues[1] % DIGITS.length];
    characters[GENERATED_PASSWORD_LENGTH - 1]                     = LETTERS[randomValues[2] % LETTERS.length];
    return characters.join('');
};

// "k7Qm…" → "k7Qm-xY3p-…" para dictarla o leerla sin perderse (los guiones no se guardan)
export const groupPassword = (password: string): string => password.match(/.{1,4}/g)?.join('-') ?? password;

// ─── FORMULARIO ────────────────────────────────────────────────────────────────

export interface UserForm
{
    firstName: string;
    lastName:  string;
    email:     string;
    role:      UserRole;
    isActive:     boolean;
    accessMethod: AccessMethod;   // solo al crear
    password:     string;         // crear con contraseña: obligatoria; edición: vacía = no cambia
}

// invite: le llega un enlace para elegir su contraseña · password: el administrador le pasa una generada
export type AccessMethod = 'invite' | 'password';

export const ACCESS_METHOD_OPTIONS: {value: AccessMethod; label: string; description: string}[] = [
    {value: 'invite',   label: 'Enviar invitación', description: 'Le llega un correo para crear su contraseña. El enlace vence en 72 h.'},
    {value: 'password', label: 'Crear con contraseña', description: 'Generamos una y tú se la pasas por un chat privado.'},
];

export type FormErrors = Partial<Record<keyof UserForm, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const buildUserForm = (user: PanelUser | null): UserForm => ({
    firstName: user?.firstName ?? '',
    lastName:  user?.lastName ?? '',
    email:     user?.email ?? '',
    role:      user?.role ?? UserRole.EDITOR,
    isActive:     user?.isActive ?? true,
    accessMethod: 'invite',
    password:     user ? '' : generatePassword(),
});

// Mismas reglas del DTO del backend
export const validateUserForm = (form: UserForm, isNew: boolean): FormErrors =>
{
    const errors: FormErrors = {};
    const nameRule = (value: string) => (value.trim().length < 2 || value.trim().length > 60 ? 'Entre 2 y 60 caracteres.' : undefined);
    const firstNameError = nameRule(form.firstName);
    const lastNameError  = nameRule(form.lastName);
    if (firstNameError) errors.firstName = firstNameError;
    if (lastNameError)  errors.lastName  = lastNameError;
    if (!EMAIL_PATTERN.test(form.email.trim()) || form.email.trim().length > 160) errors.email = 'Escribe un correo válido.';

    const passwordError = sendsPassword(form, isNew) ? findPasswordProblem(form.password) : undefined;
    if (passwordError) errors.password = passwordError;
    return errors;
};

// Regla de contraseña del panel (PanelPassword en el backend): 12 a 72 caracteres con letras y números
const findPasswordProblem = (password: string): string | undefined =>
{
    if (password.length < 12 || password.length > 72) return 'Entre 12 y 72 caracteres.';
    if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return 'Debe combinar letras y números.';
    return undefined;
};

// Crear: según el método elegido · editar: solo si se generó una nueva
const sendsPassword = (form: UserForm, isNew: boolean): boolean => (isNew ? form.accessMethod === 'password' : Boolean(form.password));

// Sin contraseña al crear, el backend invita por correo
export const buildUserPayload = (form: UserForm, isNew: boolean) => ({
    firstName: form.firstName.trim(),
    lastName:  form.lastName.trim(),
    email:     form.email.trim().toLowerCase(),
    role:      form.role,
    ...(!isNew && {isActive: form.isActive}),
    ...(sendsPassword(form, isNew) && {password: form.password}),
});

// ─── TEXTOS ────────────────────────────────────────────────────────────────────

export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
    [UserRole.ADMIN]:  'Todo el panel, incluidos usuarios, configuración y eliminar productos o categorías.',
    [UserRole.EDITOR]: 'Productos, precios, fotos, categorías, secciones y pedidos. No elimina ni entra a usuarios o configuración.',
};

export const ROLE_OPTIONS = [
    {value: UserRole.EDITOR, label: 'Editor'},
    {value: UserRole.ADMIN,  label: 'Administrador'},
];

// "3 usuarios · 1 sin acceso"
export const describeUsers = (users: PanelUser[]): string =>
{
    const inactiveCount = users.filter(user => !user.isActive).length;
    const total         = `${users.length} ${users.length === 1 ? 'usuario' : 'usuarios'}`;
    return inactiveCount ? `${total} · ${inactiveCount} sin acceso` : total;
};

export const describeLastLogin = (user: Pick<PanelUser, 'lastLoginAt' | 'invitationStatus'>, now: Date = new Date()): string =>
{
    if (user.lastLoginAt) return `Último ingreso hace ${formatTimeAgo(user.lastLoginAt, now)}`;
    if (user.invitationStatus === 'pending') return 'Aún no acepta la invitación';
    if (user.invitationStatus === 'expired') return 'La invitación venció sin usarse';
    return 'Todavía no ha ingresado';
};

export const buildInitials = (user: Pick<PanelUser, 'firstName' | 'lastName'>): string =>
    `${user.firstName.trim().charAt(0)}${user.lastName.trim().charAt(0)}`.toUpperCase();

export const roleBadge = (role: UserRole) =>
    (role === UserRole.ADMIN ? {label: 'Admin', tone: 'dark' as const} : {label: 'Editor', tone: 'light' as const});

export const accessPill = (user: Pick<PanelUser, 'isActive' | 'invitationStatus'>): {label: string; tone: 'accent' | 'light' | 'danger' | 'muted'} =>
{
    if (!user.isActive) return {label: 'Inactivo', tone: 'muted'};
    if (user.invitationStatus === 'pending') return {label: 'Invitado', tone: 'light'};
    if (user.invitationStatus === 'expired') return {label: 'Invitación vencida', tone: 'danger'};
    return {label: 'Activo', tone: 'accent'};
};

// Texto tras invitar o reenviar: a quién salió el correo, o que hay que pasar el enlace a mano
export const describeDelivery = (delivery: InvitationDelivery, intendedEmail: string): string =>
{
    const expiryHour = formatHour(delivery.expiresAt);   // "3:30 p. m." ya trae punto: no se repite
    const expiry     = `El enlace sirve una vez y vence el ${formatDate(delivery.expiresAt)} a las ${expiryHour}${expiryHour.endsWith('.') ? '' : '.'}`;
    if (!delivery.isEmailSent) return `El correo no salió (el envío está apagado o falló). Copia el enlace y envíaselo por un chat privado. ${expiry}`;
    const redirectNote = delivery.sentTo === intendedEmail ? '' : ` (el envío de pruebas lo mandó a ${delivery.sentTo})`;
    return `Le enviamos el enlace a ${intendedEmail}${redirectNote}. ${expiry}`;
};

const hourFormatter = new Intl.DateTimeFormat('es-CO', {hour: 'numeric', minute: '2-digit', timeZone: 'America/Bogota'});
const formatHour    = (isoDate: string): string => hourFormatter.format(new Date(isoDate));

// Quien nunca ha ingresado puede recibir otra invitación; a los demás se les restablece la contraseña
export const canResendInvitation = (user: Pick<PanelUser, 'invitationStatus'>): boolean => user.invitationStatus !== null;

// ─── ACTIVACIÓN ────────────────────────────────────────────────────────────────

// Mismo formato que valida el backend (base64url de 32 bytes): uno mal copiado no llega a la API
const INVITATION_TOKEN_PATTERN = /^[A-Za-z0-9_-]{40,60}$/;

export const isInvitationTokenWellFormed = (token: string | null): token is string => Boolean(token && INVITATION_TOKEN_PATTERN.test(token));

// La persona elige su contraseña y la repite
export const validateNewPassword = (password: string, confirmation: string): {password?: string; confirmation?: string} =>
{
    const passwordError = findPasswordProblem(password);
    if (passwordError) return {password: passwordError};
    if (password !== confirmation) return {confirmation: 'Las contraseñas no coinciden.'};
    return {};
};

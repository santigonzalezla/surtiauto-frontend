'use client';

import {useEffect, useState, type FormEvent} from 'react';
import {Copy, RefreshCw, Trash2} from 'lucide-react';
import Button from '@/app/components/ui/button/Button';
import SelectField from '@/app/components/ui/selectfield/SelectField';
import TextField from '@/app/components/ui/textfield/TextField';
import Toggle from '@/app/components/ui/toggle/Toggle';
import {UserRole} from '@/app/interfaces/enums';
import {toFieldErrors} from '@/app/interfaces/api-error';
import {useFetch} from '@/hooks/useFetch';
import type {ConfirmOptions} from '@/hooks/useConfirm';
import {notify, notifyApiError} from '@/lib/notify';
import {SITE_URL} from '@/lib/constants';
import {
    buildUserForm, buildUserPayload, generatePassword, groupPassword, ROLE_DESCRIPTIONS, ROLE_OPTIONS, validateUserForm,
    type FormErrors, type UserForm,
} from '@/lib/admin-users.util';
import type {PanelUser} from '@/app/interfaces/interfaces';
import styles from './usereditor.module.css';

interface UserEditorProps
{
    user:          PanelUser | null;   // null = invitar
    isCurrentUser: boolean;
    confirm:       (options: ConfirmOptions) => Promise<boolean>;
    onSaved:       (user: PanelUser, isNew: boolean) => void;
    onDeleted:     (userId: string) => void;
    onClose:       () => void;
}

interface Credentials { email: string; password: string }

// Datos de acceso listos para pegar en un chat privado
const buildAccessMessage = (credentials: Credentials): string =>
    `Tu acceso al panel de Surtiauto:\nIngresa en ${SITE_URL}/admin/ingresar\nCorreo: ${credentials.email}\nContraseña: ${credentials.password}`;

const copyText = async (text: string, successTitle: string) =>
{
    try
    {
        await navigator.clipboard.writeText(text);
        notify.success(successTitle, 'Envíala por un chat privado, nunca en un grupo.');
    }
    catch
    {
        notify.info('No pudimos copiar', 'Selecciona el texto y cópialo a mano.');
    }
};

// Panel de la derecha: invitar (crear la cuenta con una contraseña generada) o editar a alguien del equipo.
// Tras crear o restablecer, se muestran los datos de acceso una sola vez para copiarlos.
const UserEditor = ({user, isCurrentUser, confirm, onSaved, onDeleted, onClose}: UserEditorProps) =>
{
    const isNew = user === null;
    const [form,          setForm]          = useState<UserForm>(() => buildUserForm(user));
    const [errors,        setErrors]        = useState<FormErrors>({});
    const [isResetting,   setIsResetting]   = useState(false);
    const [credentials,   setCredentials]   = useState<Credentials | null>(null);

    const {execute: saveUser, isLoading: isSaving, error: saveError} = useFetch<PanelUser>('user', {method: isNew ? 'POST' : 'PATCH', immediate: false});
    const {execute: deleteUser, error: deleteError} = useFetch<{message: string}>('user', {method: 'DELETE', immediate: false});

    const isDuplicateEmail = saveError?.code === 'DATA_002';
    useEffect(() => { if (saveError && saveError.code !== 'VAL_001' && !isDuplicateEmail) notifyApiError(saveError); }, [saveError, isDuplicateEmail]);
    useEffect(() => { if (deleteError) notifyApiError(deleteError); }, [deleteError]);

    const serverErrors = saveError?.code === 'VAL_001' ? toFieldErrors(saveError) : {};
    const fieldError   = (field: keyof UserForm) =>
        errors[field] ?? serverErrors[field] ?? (field === 'email' && isDuplicateEmail ? 'Ya hay una cuenta con este correo (puede estar eliminada).' : undefined);
    const showsPassword = isNew || isResetting;

    const updateForm = <Key extends keyof UserForm>(key: Key, value: UserForm[Key]) =>
        setForm(currentForm => ({...currentForm, [key]: value}));

    const startReset = () => { setIsResetting(true); updateForm('password', generatePassword()); };
    const cancelReset = () => { setIsResetting(false); updateForm('password', ''); };

    const handleSubmit = async (submitEvent: FormEvent<HTMLFormElement>) =>
    {
        submitEvent.preventDefault();
        const formErrors = validateUserForm(form, isNew);
        setErrors(formErrors);
        if (Object.keys(formErrors).length > 0) return;

        const savedUser = await saveUser({body: buildUserPayload(form, isNew)}, isNew ? 'user' : `user/${user.id}`);
        if (!savedUser) return;

        onSaved(savedUser, isNew);
        if (form.password && isCurrentUser) notify.success('Contraseña cambiada', 'Tu sesión se cerrará en unos minutos: vuelve a ingresar con la nueva.');
        else if (form.password) setCredentials({email: savedUser.email, password: form.password});
        else notify.success('Cambios guardados', form.isActive ? undefined : 'Se cerraron sus sesiones abiertas.');
        setIsResetting(false);
        updateForm('password', '');
    };

    const handleDelete = async () =>
    {
        if (!user) return;
        const isConfirmed = await confirm({
            title:        `¿Eliminar a ${user.firstName} ${user.lastName}?`,
            message:      'Pierde el acceso al panel de inmediato y se cierran sus sesiones. Su historial de cambios se conserva.',
            confirmLabel: 'Eliminar usuario',
            cancelLabel:  'Volver',
            isDanger:     true,
        });
        if (!isConfirmed) return;
        if (!await deleteUser({}, `user/${user.id}`)) return;
        notify.success('Usuario eliminado');
        onDeleted(user.id);
    };

    // Tras crear o cambiar la contraseña: se muestra una sola vez
    if (credentials)
        return (
            <section className={styles.panel} aria-labelledby="user-editor-title">
                <h2 id="user-editor-title" className={styles.title}>{isNew ? 'Cuenta creada' : 'Contraseña cambiada'}</h2>
                <p className={styles.text}>Copia estos datos y envíaselos por un chat privado. La contraseña no se vuelve a mostrar.</p>
                <dl className={styles.credentials}>
                    <dt>Correo</dt>
                    <dd>{credentials.email}</dd>
                    <dt>Contraseña</dt>
                    <dd className={styles.mono}>{groupPassword(credentials.password)}</dd>
                </dl>
                <p className={styles.hint}>Los guiones son solo para leerla: se escribe sin ellos.</p>
                <Button variant="dark" icon={<Copy/>} isFullWidth onClick={() => copyText(buildAccessMessage(credentials), 'Datos de acceso copiados')}>Copiar datos de acceso</Button>
                <Button variant="secondary" isFullWidth onClick={() => (isNew ? onClose() : setCredentials(null))}>Listo</Button>
            </section>
        );

    return (
        <section className={styles.panel} aria-labelledby="user-editor-title">
            <div className={styles.head}>
                <h2 id="user-editor-title" className={styles.title}>{isNew ? 'Invitar usuario' : `Editar · ${user.firstName} ${user.lastName}`}</h2>
                <button type="button" className={styles.close} onClick={onClose}>Cerrar</button>
            </div>

            <form className={styles.form} onSubmit={handleSubmit} noValidate>
                <div className={styles.row}>
                    <TextField label="Nombre" value={form.firstName} onChange={event => updateForm('firstName', event.target.value)} maxLength={60} autoComplete="off" error={fieldError('firstName')}/>
                    <TextField label="Apellido" value={form.lastName} onChange={event => updateForm('lastName', event.target.value)} maxLength={60} autoComplete="off" error={fieldError('lastName')}/>
                </div>
                <TextField label="Correo" type="email" value={form.email} onChange={event => updateForm('email', event.target.value)} maxLength={160} autoComplete="off" error={fieldError('email')} hint="Con este correo inicia sesión"/>
                <SelectField
                    label="Rol"
                    value={form.role}
                    onChange={event => updateForm('role', event.target.value as UserRole)}
                    options={ROLE_OPTIONS}
                    disabled={isCurrentUser}
                    hint={isCurrentUser ? 'No puedes quitarte el rol de administrador.' : ROLE_DESCRIPTIONS[form.role]}
                />

                {!isNew && (
                    <Toggle
                        label="Acceso al panel"
                        description={isCurrentUser ? 'No puedes quitarte el acceso' : form.isActive ? 'Puede iniciar sesión' : 'No puede iniciar sesión; al guardar se cierran sus sesiones'}
                        isOn={form.isActive}
                        onChange={isOn => updateForm('isActive', isOn)}
                        isDisabled={isCurrentUser}
                    />
                )}

                <div className={styles.field}>
                    <span className={styles.label}>{isNew ? 'Contraseña inicial' : 'Contraseña'}</span>
                    {showsPassword ? (
                        <>
                            <div className={styles.passwordBox}>
                                <span className={styles.mono} aria-label="Contraseña generada">{groupPassword(form.password)}</span>
                                <button type="button" className={styles.iconButton} onClick={() => updateForm('password', generatePassword())} aria-label="Generar otra contraseña">
                                    <RefreshCw aria-hidden="true"/>
                                </button>
                                <button type="button" className={styles.iconButton} onClick={() => copyText(form.password, 'Contraseña copiada')} aria-label="Copiar la contraseña">
                                    <Copy aria-hidden="true"/>
                                </button>
                            </div>
                            <span className={styles.hint}>
                                {isNew
                                    ? 'Generada al azar. Al crear la cuenta te mostramos los datos para enviárselos.'
                                    : isCurrentUser ? 'Cópiala antes de guardar: al guardar se cierran tus sesiones y vuelves a ingresar con ella.' : 'Se aplica al guardar y cierra sus sesiones abiertas.'}
                            </span>
                            {fieldError('password') && <span className={styles.error}>{fieldError('password')}</span>}
                            {!isNew && <button type="button" className={styles.link} onClick={cancelReset}>No cambiar la contraseña</button>}
                        </>
                    ) : (
                        <button type="button" className={styles.link} onClick={startReset}>{isCurrentUser ? 'Cambiar mi contraseña' : 'Restablecer contraseña'}</button>
                    )}
                </div>

                <Button type="submit" variant="dark" isFullWidth isDisabled={isSaving}>{isSaving ? 'Guardando…' : isNew ? 'Crear cuenta' : 'Guardar'}</Button>
            </form>

            {user && !isCurrentUser && (
                <button type="button" className={styles.delete} onClick={handleDelete}><Trash2 aria-hidden="true"/> Eliminar usuario</button>
            )}
        </section>
    );
};

export default UserEditor;

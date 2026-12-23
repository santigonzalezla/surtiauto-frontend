'use client';

import {useEffect, useState, type FormEvent} from 'react';
import Image from 'next/image';
import {useRouter} from 'next/navigation';
import {Lock} from 'lucide-react';
import Logo from '@/app/components/shared/logo/Logo';
import Button from '@/app/components/ui/button/Button';
import TextField from '@/app/components/ui/textfield/TextField';
import {toFieldErrors} from '@/app/interfaces/api-error';
import {useAuth} from '@/context/AuthContext';
import {useFetch} from '@/hooks/useFetch';
import {notify, notifyApiError} from '@/lib/notify';
import {isInvitationTokenWellFormed, validateNewPassword} from '@/lib/admin-users.util';
import styles from '../ingresar/login.module.css';

interface InvitationPreview
{
    email:     string;
    firstName: string;
}

interface ActivateAccountFormProps
{
    token: string | null;
}

type PasswordErrors = ReturnType<typeof validateNewPassword>;

// Activa la cuenta desde el enlace de invitación: muestra a quién es, pide la contraseña dos veces
// y entra al panel. Un enlace vencido, usado o mal copiado explica qué hacer en vez de mostrar el formulario.
const ActivateAccountForm = ({token}: ActivateAccountFormProps) =>
{
    const isTokenWellFormed = isInvitationTokenWellFormed(token);
    const router    = useRouter();
    const {login}   = useAuth();

    const {data: preview, isLoading: isChecking, error: checkError} = useFetch<InvitationPreview>('auth/invitation/check', {
        method:    'POST',
        body:      {token},
        auth:      false,
        immediate: isTokenWellFormed,
    });
    const {execute: acceptInvitation, isLoading: isAccepting, error: acceptError} = useFetch<{message: string}>('auth/invitation/accept', {
        method:    'POST',
        auth:      false,
        immediate: false,
    });

    const [password,     setPassword]     = useState('');
    const [confirmation, setConfirmation] = useState('');
    const [errors,       setErrors]       = useState<PasswordErrors>({});

    // El token ya está en memoria: se quita de la barra y del historial para que no quede a la vista
    useEffect(() => { if (token) window.history.replaceState(null, '', '/admin/activar'); }, [token]);

    // VAL_001 en la revisión = token mal formado: para la persona es lo mismo que un enlace vencido
    const isLinkUnusable = !isTokenWellFormed || ['INVITE_001', 'VAL_001'].includes(checkError?.code ?? '') || acceptError?.code === 'INVITE_001';
    const hasCheckFailed = Boolean(checkError) && !isLinkUnusable;
    useEffect(() =>
    {
        const shownError = [checkError, acceptError].find(apiError => apiError && apiError.code !== 'INVITE_001' && apiError.code !== 'VAL_001');
        if (shownError) notifyApiError(shownError);
    }, [checkError, acceptError]);

    const serverErrors  = acceptError?.code === 'VAL_001' ? toFieldErrors(acceptError) : {};
    const passwordError = errors.password ?? serverErrors.password;

    const handleSubmit = async (submitEvent: FormEvent<HTMLFormElement>) =>
    {
        submitEvent.preventDefault();
        const formErrors = validateNewPassword(password, confirmation);
        setErrors(formErrors);
        if (Object.keys(formErrors).length > 0 || !preview) return;

        if (!await acceptInvitation({body: {token, password}})) return;

        // La contraseña es nueva y conocida: se entra directo. Si el login falla, queda la página de ingreso.
        const loginError = await login(preview.email, password);
        if (loginError)
        {
            notify.success('Contraseña creada', 'Inicia sesión con tu correo y la contraseña que elegiste.');
            return router.replace('/admin/ingresar');
        }
        notify.success(`Listo, ${preview.firstName}`, 'Tu acceso al panel quedó activo.');
        router.replace('/admin');
    };

    return (
        <main className={styles.page}>
            <section className={styles.brand} aria-hidden="true">
                <Logo tone="dark"/>
                <p className={styles.headline}>Panel de <em>administración</em></p>
                <div className={styles.media}>
                    <Image src="/images/home/llanta.png" alt="" width={520} height={520} className={styles.image} priority/>
                </div>
            </section>

            <section className={styles.formArea}>
                {isLinkUnusable ? (
                    <div className={styles.form}>
                        <div className={styles.heading}>
                            <h1 className={styles.title}>Este enlace ya no sirve</h1>
                            <p className={styles.lead}>
                                Las invitaciones vencen a las 72 horas y se usan una sola vez. Pídele a un administrador que te envíe una nueva.
                                Si ya creaste tu contraseña, inicia sesión.
                            </p>
                        </div>
                        <Button href="/admin/ingresar" size="large" isFullWidth>Ir a iniciar sesión</Button>
                    </div>
                ) : hasCheckFailed ? (
                    <div className={styles.form}>
                        <div className={styles.heading}>
                            <h1 className={styles.title}>No pudimos revisar tu invitación</h1>
                            <p className={styles.lead}>Recarga la página en unos segundos. Si sigue igual, pídele a un administrador un enlace nuevo.</p>
                        </div>
                    </div>
                ) : isChecking || !preview ? (
                    <output className={styles.lead}>Revisando tu invitación…</output>
                ) : (
                    <form className={styles.form} onSubmit={handleSubmit} noValidate>
                        <div className={styles.heading}>
                            <h1 className={styles.title}>Hola, {preview.firstName}</h1>
                            <p className={styles.lead}>Crea tu contraseña para entrar al panel con <strong>{preview.email}</strong>.</p>
                        </div>

                        {/* El correo oculto le dice al gestor de contraseñas a qué cuenta guardar la nueva */}
                        <input type="email" name="username" autoComplete="username" value={preview.email} readOnly hidden/>
                        <TextField
                            label="Contraseña"
                            type="password"
                            autoComplete="new-password"
                            icon={<Lock/>}
                            hint="Mínimo 12 caracteres, con letras y números"
                            value={password}
                            onChange={changeEvent => setPassword(changeEvent.target.value)}
                            maxLength={72}
                            error={passwordError}
                            required
                        />
                        <TextField
                            label="Repite la contraseña"
                            type="password"
                            autoComplete="new-password"
                            icon={<Lock/>}
                            value={confirmation}
                            onChange={changeEvent => setConfirmation(changeEvent.target.value)}
                            maxLength={72}
                            error={errors.confirmation}
                            required
                        />

                        <Button type="submit" size="large" isFullWidth isDisabled={isAccepting || !password || !confirmation}>
                            {isAccepting ? 'Guardando…' : 'Crear contraseña y entrar'}
                        </Button>
                    </form>
                )}
            </section>
        </main>
    );
};

export default ActivateAccountForm;

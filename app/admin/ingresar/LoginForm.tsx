'use client';

import {useEffect, useState, type FormEvent} from 'react';
import Image from 'next/image';
import {useRouter} from 'next/navigation';
import {Lock, User} from 'lucide-react';
import Logo from '@/app/components/shared/logo/Logo';
import Button from '@/app/components/ui/button/Button';
import TextField from '@/app/components/ui/textfield/TextField';
import {useAuth} from '@/context/AuthContext';
import styles from './login.module.css';

const PASSWORD_MIN_LENGTH = 10;

const LoginForm = () =>
{
    const {login, isAuthenticated, isHydrated} = useAuth();
    const router = useRouter();

    const [email,        setEmail]        = useState('');
    const [password,     setPassword]     = useState('');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Si ya hay sesión, no tiene sentido mostrar el formulario
    useEffect(() =>
    {
        if (isHydrated && isAuthenticated) router.replace('/admin');
    }, [isHydrated, isAuthenticated, router]);

    const handleSubmit = async (submitEvent: FormEvent<HTMLFormElement>) =>
    {
        submitEvent.preventDefault();
        setIsSubmitting(true);
        setErrorMessage(null);

        const loginError = await login(email.trim(), password);
        setIsSubmitting(false);
        if (loginError) return setErrorMessage(loginError.message);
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
                <form className={styles.form} onSubmit={handleSubmit} noValidate>
                    <div className={styles.heading}>
                        <h1 className={styles.title}>Inicia sesión</h1>
                        <p className={styles.lead}>Gestiona productos, escalas de precio y pedidos.</p>
                    </div>

                    <TextField
                        label="Correo"
                        type="email"
                        autoComplete="username"
                        placeholder="tu@correo.com"
                        icon={<User/>}
                        value={email}
                        onChange={changeEvent => setEmail(changeEvent.target.value)}
                        required
                    />
                    <TextField
                        label="Contraseña"
                        type="password"
                        autoComplete="current-password"
                        icon={<Lock/>}
                        hint={`Mínimo ${PASSWORD_MIN_LENGTH} caracteres`}
                        value={password}
                        onChange={changeEvent => setPassword(changeEvent.target.value)}
                        minLength={PASSWORD_MIN_LENGTH}
                        required
                    />

                    <Button type="submit" size="large" isFullWidth isDisabled={isSubmitting || !email || password.length < PASSWORD_MIN_LENGTH}>
                        {isSubmitting ? 'Entrando…' : 'Entrar'}
                    </Button>

                    {errorMessage && <p className={styles.error} role="alert">{errorMessage}</p>}
                </form>
            </section>
        </main>
    );
};

export default LoginForm;

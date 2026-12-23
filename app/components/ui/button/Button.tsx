import Link from 'next/link';
import type {ReactNode} from 'react';
import styles from './button.module.css';

// Variantes del Figma: Primary (naranja) = compra; Dark = acción secundaria fuerte;
// Secondary = neutra; WhatsApp = canal de ayuda. Alto mínimo 44px.
export type ButtonVariant = 'primary' | 'dark' | 'secondary' | 'whatsapp';
export type ButtonSize    = 'large' | 'medium';

interface ButtonBaseProps
{
    children:     ReactNode;
    variant?:     ButtonVariant;
    size?:        ButtonSize;
    icon?:        ReactNode;
    isFullWidth?: boolean;
    className?:   string;
}

interface ButtonAsButtonProps extends ButtonBaseProps
{
    href?:       undefined;
    type?:       'button' | 'submit';
    form?:       string;   // id del formulario cuando el botón queda fuera de él
    onClick?:    () => void;
    isDisabled?: boolean;
}

interface ButtonAsLinkProps extends ButtonBaseProps
{
    href:        string;
    isExternal?: boolean;
}

export type ButtonProps = ButtonAsButtonProps | ButtonAsLinkProps;

const Button = (props: ButtonProps) =>
{
    const {children, variant = 'primary', size = 'medium', icon, isFullWidth = false, className = ''} = props;

    const sharedProps = {
        className:         `${styles.button} ${className}`,
        'data-variant':    variant,
        'data-size':       size,
        'data-full-width': isFullWidth,
    };

    const content = (
        <>
            {icon && <span className={styles.icon} aria-hidden="true">{icon}</span>}
            <span>{children}</span>
        </>
    );

    if (props.href !== undefined)
    {
        if (props.isExternal)
            return <a href={props.href} target="_blank" rel="noopener noreferrer" {...sharedProps}>{content}</a>;
        return <Link href={props.href} {...sharedProps}>{content}</Link>;
    }

    return (
        <button type={props.type ?? 'button'} form={props.form} onClick={props.onClick} disabled={props.isDisabled} {...sharedProps}>
            {content}
        </button>
    );
};

export default Button;

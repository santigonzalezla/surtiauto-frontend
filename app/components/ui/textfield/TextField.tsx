import {useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes} from 'react';
import styles from './textfield.module.css';

interface TextFieldBaseProps
{
    label:      string;
    hint?:      string;
    error?:     string;
    icon?:      ReactNode;   // ícono a la izquierda (correo, buscar)
    prefix?:    string;      // "$" de los precios
    suffix?:    string;      // "u o más"
    isMono?:    boolean;     // SKU, referencias y mensajes de plantilla
    className?: string;
}

type TextFieldInputProps    = TextFieldBaseProps & {isMultiline?: false} & Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix'>;
type TextFieldTextareaProps = TextFieldBaseProps & {isMultiline: true} & TextareaHTMLAttributes<HTMLTextAreaElement>;
export type TextFieldProps  = TextFieldInputProps | TextFieldTextareaProps;

// Campo de formulario del Figma (Input): etiqueta arriba, pista o error abajo. El error se anuncia
// con aria-describedby y aria-invalid.
const TextField = (props: TextFieldProps) =>
{
    const generatedId = useId();
    const {label, hint, error, icon, prefix, suffix, isMono = false, className = '', isMultiline, ...controlProps} = props;
    const controlId   = controlProps.id ?? generatedId;
    const messageId   = `${controlId}-message`;
    const message     = error ?? hint;

    const sharedControlProps = {
        id:                 controlId,
        className:          styles.control,
        'aria-invalid':     error ? true : undefined,
        'aria-describedby': message ? messageId : undefined,
    };

    return (
        <div className={`${styles.field} ${className}`} data-invalid={!!error} data-mono={isMono}>
            <label htmlFor={controlId} className={styles.label}>{label}</label>
            <div className={styles.box} data-multiline={!!isMultiline}>
                {icon && <span className={styles.icon} aria-hidden="true">{icon}</span>}
                {prefix && <span className={styles.affix} aria-hidden="true">{prefix}</span>}
                {isMultiline
                    ? <textarea {...(controlProps as TextareaHTMLAttributes<HTMLTextAreaElement>)} {...sharedControlProps}/>
                    : <input {...(controlProps as InputHTMLAttributes<HTMLInputElement>)} {...sharedControlProps}/>}
                {suffix && <span className={styles.affix} aria-hidden="true">{suffix}</span>}
            </div>
            {message && <p id={messageId} className={styles.message}>{message}</p>}
        </div>
    );
};

export default TextField;

import {useId, type SelectHTMLAttributes} from 'react';
import {ChevronDown} from 'lucide-react';
import styles from './selectfield.module.css';

export interface SelectOption
{
    value: string;
    label: string;
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement>
{
    label:    string;
    options:  SelectOption[];
    hint?:    string;
    error?:   string;
}

// Select nativo con el look del Figma: accesible y con el selector del sistema en móvil
const SelectField = ({label, options, hint, error, className = '', ...selectProps}: SelectFieldProps) =>
{
    const generatedId = useId();
    const selectId    = selectProps.id ?? generatedId;
    const message     = error ?? hint;

    return (
        <div className={`${styles.field} ${className}`} data-invalid={!!error}>
            <label htmlFor={selectId} className={styles.label}>{label}</label>
            <div className={styles.box}>
                <select {...selectProps} id={selectId} className={styles.select} aria-invalid={error ? true : undefined}>
                    {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
                <ChevronDown className={styles.chevron} aria-hidden="true"/>
            </div>
            {message && <p className={styles.message}>{message}</p>}
        </div>
    );
};

export default SelectField;

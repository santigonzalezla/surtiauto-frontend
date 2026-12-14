import styles from './toggle.module.css';

interface ToggleProps
{
    isOn:         boolean;
    onChange:     (isOn: boolean) => void;
    label:        string;        // siempre: si no se ve, va como aria-label
    isLabelHidden?: boolean;
    description?: string;
    isDisabled?:  boolean;
}

// Interruptor del Figma (naranja encendido, gris apagado). Es un botón con role="switch".
const Toggle = ({isOn, onChange, label, isLabelHidden = false, description, isDisabled = false}: ToggleProps) =>
{
    const switchButton = (
        <button
            type="button"
            role="switch"
            aria-checked={isOn}
            aria-label={isLabelHidden ? label : undefined}
            className={styles.switch}
            onClick={() => onChange(!isOn)}
            disabled={isDisabled}
        >
            <span className={styles.thumb}/>
        </button>
    );

    if (isLabelHidden) return switchButton;

    return (
        <div className={styles.row}>
            <span className={styles.text}>
                <span className={styles.label}>{label}</span>
                {description && <span className={styles.description}>{description}</span>}
            </span>
            {switchButton}
        </div>
    );
};

export default Toggle;

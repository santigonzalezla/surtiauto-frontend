import {useId} from 'react';
import {SECTION_TYPE_LABELS, type SectionType} from '@/app/interfaces/enums';
import {EDITABLE_SECTION_TYPES} from '@/lib/admin-sections.util';
import SectionTypeIcon from './SectionTypeIcon';
import styles from './sectiontypepicker.module.css';

interface SectionTypePickerProps
{
    value:    SectionType;
    onChange: (type: SectionType) => void;
}

// Selector de tipo (SectionTypeOption del Figma): radios nativos con forma de tarjeta; el elegido va
// en tinta con el ícono en naranja
const SectionTypePicker = ({value, onChange}: SectionTypePickerProps) =>
{
    const groupName = useId();

    return (
        <fieldset className={styles.options}>
            <legend className="visually-hidden">Tipo de sección</legend>
            {EDITABLE_SECTION_TYPES.map(sectionType => (
                <label key={sectionType} className={styles.option}>
                    <input
                        type="radio"
                        name={groupName}
                        value={sectionType}
                        checked={sectionType === value}
                        onChange={() => onChange(sectionType)}
                        className="visually-hidden"
                    />
                    <span className={styles.tile}><SectionTypeIcon type={sectionType}/></span>
                    <span className={styles.label}>{SECTION_TYPE_LABELS[sectionType]}</span>
                </label>
            ))}
        </fieldset>
    );
};

export default SectionTypePicker;

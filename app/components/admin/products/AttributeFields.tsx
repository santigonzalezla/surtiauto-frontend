import SelectField from '@/app/components/ui/selectfield/SelectField';
import TextField from '@/app/components/ui/textfield/TextField';
import {AttributeType} from '@/app/interfaces/enums';
import {ATTRIBUTE_BOOLEAN_OPTIONS} from '@/lib/admin-product-form.util';
import type {CategoryAttribute} from '@/app/interfaces/interfaces';
import styles from './repeater.module.css';

interface AttributeFieldsProps
{
    attributes: CategoryAttribute[];
    values:     Record<string, string>;
    errors:     Partial<Record<string, string>>;
    onChange:   (attributeId: string, value: string) => void;
}

// Ficha técnica: los atributos los define la categoría (ancho, rin, voltaje…) y alimentan los filtros de la tienda
const AttributeFields = ({attributes, values, errors, onChange}: AttributeFieldsProps) =>
{
    if (attributes.length === 0) return <p className={styles.empty}>Esta categoría no tiene atributos. Se definen en Categorías.</p>;

    return (
        <div className={styles.grid}>
            {attributes.map(attribute =>
            {
                const label = `${attribute.name}${attribute.isRequired ? ' *' : ''}`;
                const value = values[attribute.id] ?? '';
                const error = errors[`attribute-${attribute.id}`];

                if (attribute.type === AttributeType.SELECT)
                    return <SelectField key={attribute.id} label={label} value={value} onChange={event => onChange(attribute.id, event.target.value)} error={error}
                        options={[{value: '', label: 'Sin definir'}, ...attribute.options.map(option => ({value: option, label: option}))]}/>;

                if (attribute.type === AttributeType.BOOLEAN)
                    return <SelectField key={attribute.id} label={label} value={value} onChange={event => onChange(attribute.id, event.target.value)} error={error} options={ATTRIBUTE_BOOLEAN_OPTIONS}/>;

                return (
                    <TextField
                        key={attribute.id}
                        label={label}
                        value={value}
                        onChange={event => onChange(attribute.id, event.target.value)}
                        inputMode={attribute.type === AttributeType.NUMBER ? 'decimal' : undefined}
                        suffix={attribute.unit ?? undefined}
                        maxLength={120}
                        error={error}
                    />
                );
            })}
        </div>
    );
};

export default AttributeFields;

import {Plus, X} from 'lucide-react';
import TextField from '@/app/components/ui/textfield/TextField';
import {keepDigits, type FitmentRow} from '@/lib/admin-product-form.util';
import styles from './repeater.module.css';

const MAX_FITMENTS = 100;
const EMPTY_FITMENT: FitmentRow = {make: '', model: '', yearFrom: '', yearTo: '', engine: '', position: ''};

interface FitmentEditorProps
{
    fitments: FitmentRow[];
    errors:   Partial<Record<string, string>>;
    onChange: (fitments: FitmentRow[]) => void;
}

// Vehículos compatibles: arman la tabla "¿Le sirve a mi carro?" de la ficha y el filtro por vehículo
const FitmentEditor = ({fitments, errors, onChange}: FitmentEditorProps) =>
{
    const updateFitment = (position: number, changes: Partial<FitmentRow>) =>
        onChange(fitments.map((fitment, fitmentPosition) => (fitmentPosition === position ? {...fitment, ...changes} : fitment)));

    return (
        <div className={styles.list}>
            {fitments.length === 0 && <p className={styles.empty}>Sin vehículos. Agrégalos si el repuesto es para modelos específicos.</p>}

            {fitments.map((fitment, position) => (
                <fieldset key={position} className={styles.item}>
                    <legend className="visually-hidden">Vehículo {position + 1}</legend>
                    <div className={styles.fitmentRow}>
                        <TextField label="Marca" value={fitment.make} onChange={event => updateFitment(position, {make: event.target.value})} placeholder="Chevrolet" maxLength={40}/>
                        <TextField label="Modelo" value={fitment.model} onChange={event => updateFitment(position, {model: event.target.value})} placeholder="Spark GT" maxLength={60}/>
                        <TextField label="Desde" inputMode="numeric" value={fitment.yearFrom} onChange={event => updateFitment(position, {yearFrom: keepDigits(event.target.value).slice(0, 4)})} placeholder="2011"/>
                        <TextField label="Hasta" inputMode="numeric" value={fitment.yearTo} onChange={event => updateFitment(position, {yearTo: keepDigits(event.target.value).slice(0, 4)})} placeholder="2020"/>
                        <TextField label="Motor" value={fitment.engine} onChange={event => updateFitment(position, {engine: event.target.value})} placeholder="1.2L" maxLength={40}/>
                        <TextField label="Posición" value={fitment.position} onChange={event => updateFitment(position, {position: event.target.value})} placeholder="Delantera" maxLength={40}/>
                        <button type="button" className={styles.remove} onClick={() => onChange(fitments.filter((_, fitmentPosition) => fitmentPosition !== position))} aria-label={`Quitar el vehículo ${position + 1}`}>
                            <X aria-hidden="true"/>
                        </button>
                    </div>
                    {errors[`fitment-${position}`] && <p className={styles.error}>{errors[`fitment-${position}`]}</p>}
                </fieldset>
            ))}

            {fitments.length < MAX_FITMENTS && (
                <button type="button" className={styles.add} onClick={() => onChange([...fitments, {...EMPTY_FITMENT}])}>
                    <Plus aria-hidden="true"/> Agregar vehículo
                </button>
            )}
        </div>
    );
};

export default FitmentEditor;

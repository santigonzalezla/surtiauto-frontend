import {Plus, X} from 'lucide-react';
import TextField from '@/app/components/ui/textfield/TextField';
import type {FaqRow} from '@/lib/admin-product-form.util';
import styles from './repeater.module.css';

const MAX_FAQS = 10;

interface FaqEditorProps
{
    faqs:     FaqRow[];
    errors:   Partial<Record<string, string>>;
    onChange: (faqs: FaqRow[]) => void;
}

// Preguntas frecuentes visibles en la ficha (también van en el JSON-LD para buscadores e IA)
const FaqEditor = ({faqs, errors, onChange}: FaqEditorProps) =>
{
    const updateFaq = (position: number, changes: Partial<FaqRow>) =>
        onChange(faqs.map((faq, faqPosition) => (faqPosition === position ? {...faq, ...changes} : faq)));

    return (
        <div className={styles.list}>
            {faqs.length === 0 && <p className={styles.empty}>Sin preguntas. Agrega las que más te hacen por WhatsApp.</p>}

            {faqs.map((faq, position) => (
                <fieldset key={position} className={styles.item}>
                    <legend className="visually-hidden">Pregunta {position + 1}</legend>
                    <div className={styles.faqRow}>
                        <div className={styles.faqFields}>
                            <TextField label="Pregunta" value={faq.question} onChange={event => updateFaq(position, {question: event.target.value})} maxLength={200} placeholder="¿Sirve para carros con rin 15?"/>
                            <TextField label="Respuesta" isMultiline rows={2} value={faq.answer} onChange={event => updateFaq(position, {answer: event.target.value})} maxLength={1000}/>
                        </div>
                        <button type="button" className={styles.remove} onClick={() => onChange(faqs.filter((_, faqPosition) => faqPosition !== position))} aria-label={`Quitar la pregunta ${position + 1}`}>
                            <X aria-hidden="true"/>
                        </button>
                    </div>
                    {errors[`faq-${position}`] && <p className={styles.error}>{errors[`faq-${position}`]}</p>}
                </fieldset>
            ))}

            {faqs.length < MAX_FAQS && (
                <button type="button" className={styles.add} onClick={() => onChange([...faqs, {question: '', answer: ''}])}>
                    <Plus aria-hidden="true"/> Agregar pregunta
                </button>
            )}
        </div>
    );
};

export default FaqEditor;

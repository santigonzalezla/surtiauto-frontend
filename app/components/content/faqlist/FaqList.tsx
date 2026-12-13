import type {FaqItem} from '@/lib/seo/jsonld';
import styles from './faqlist.module.css';

// Preguntas desplegables con <details>: funcionan sin JavaScript y el texto queda en el HTML para los buscadores
const FaqList = ({faqItems}: {faqItems: FaqItem[]}) =>
(
    <div className={styles.faqList}>
        {faqItems.map(faqItem => (
            <details key={faqItem.question} className={styles.faq}>
                <summary className={styles.question}>{faqItem.question}</summary>
                <p className={styles.answer}>{faqItem.answer}</p>
            </details>
        ))}
    </div>
);

export default FaqList;

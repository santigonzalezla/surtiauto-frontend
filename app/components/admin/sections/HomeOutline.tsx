import PanelCard from '@/app/components/admin/panelcard/PanelCard';
import type {Section} from '@/app/interfaces/interfaces';
import {getSectionStatus, SECTION_STATUS_LABELS, type SectionStatus} from '@/lib/admin-sections.util';
import styles from './homeoutline.module.css';

type OutlineTone = 'fixed' | 'visible' | 'scheduled' | 'hidden';

const TONE_BY_STATUS: Record<SectionStatus, OutlineTone> = {
    fixed:     'fixed',
    visible:   'visible',
    scheduled: 'scheduled',
    expired:   'hidden',
    hidden:    'hidden',
};

const LEGEND: {tone: OutlineTone; label: string}[] = [
    {tone: 'visible',   label: 'Visible'},
    {tone: 'scheduled', label: 'Programada'},
    {tone: 'fixed',     label: 'Fija'},
    {tone: 'hidden',    label: 'Oculta o vencida'},
];

interface OutlineBlockProps
{
    label:    string;
    tag:      string;
    tone:     OutlineTone;
    isTall?:  boolean;
}

const OutlineBlock = ({label, tag, tone, isTall = false}: OutlineBlockProps) =>
(
    <li className={styles.block} data-tone={tone} data-tall={isTall}>
        <span className={styles.blockLabel}>{label}</span>
        <span className={styles.blockTag}>{tag}</span>
    </li>
);

interface HomeOutlineProps
{
    sections: Section[];
}

// "Así se ve la home": el esqueleto de la página en el orden de la lista
const HomeOutline = ({sections}: HomeOutlineProps) =>
(
    <PanelCard
        title="Así se ve la home"
        subtitle="El orden de la lista es el orden en la tienda. La barra, el buscador y el footer no se mueven; el catálogo se mueve pero siempre se ve."
        className={styles.card}
    >
        <ol className={styles.outline} aria-label="Esquema de la home">
            <OutlineBlock label="Barra superior" tag="Fija" tone="fixed"/>
            <OutlineBlock label="Hero · buscador" tag="Fija" tone="fixed" isTall/>
            {sections.map(section =>
            {
                const status = getSectionStatus(section);
                return <OutlineBlock key={section.id} label={section.title} tag={SECTION_STATUS_LABELS[status]} tone={TONE_BY_STATUS[status]} isTall={status === 'fixed'}/>;
            })}
            <OutlineBlock label="Footer" tag="Fija" tone="fixed"/>
        </ol>

        <ul className={styles.legend} aria-label="Leyenda">
            {LEGEND.map(legendItem => (
                <li key={legendItem.tone} className={styles.legendItem}>
                    <span className={styles.swatch} data-tone={legendItem.tone} aria-hidden="true"/>
                    {legendItem.label}
                </li>
            ))}
        </ul>
    </PanelCard>
);

export default HomeOutline;

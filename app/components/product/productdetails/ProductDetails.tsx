'use client';

import {type ReactNode, useState} from 'react';
import {ChevronDown} from 'lucide-react';
import styles from './productdetails.module.css';

export interface DetailPanel
{
    id:      string;
    label:   string;
    content: ReactNode;   // se pinta en el servidor: todo el texto está en el HTML aunque el panel esté cerrado
}

// Escritorio: pestañas (Figma Tabs). Móvil: acordeón (Figma PDP Mobile). Un solo estado y un solo
// contenido por panel; el CSS decide qué cabecera se ve, así no se duplica texto en la página.
const ProductDetails = ({panels}: {panels: DetailPanel[]}) =>
{
    const [openPanelId, setOpenPanelId] = useState<string | null>(panels[0]?.id ?? null);

    const togglePanel = (panelId: string) => setOpenPanelId(currentId => (currentId === panelId ? null : panelId));

    return (
        <div className={styles.details}>
            <div className={styles.tabs} role="tablist" aria-label="Detalles del producto">
                {panels.map(panel => (
                    <button
                        key={panel.id}
                        id={`tab-${panel.id}`}
                        type="button"
                        role="tab"
                        className={styles.tab}
                        aria-selected={openPanelId === panel.id}
                        aria-controls={`panel-${panel.id}`}
                        tabIndex={openPanelId === panel.id || (openPanelId === null && panel === panels[0]) ? 0 : -1}
                        onClick={() => setOpenPanelId(panel.id)}
                    >
                        {panel.label}
                    </button>
                ))}
            </div>

            {panels.map(panel => (
                <section key={panel.id} className={styles.section}>
                    <h2 className={styles.accordionHeading}>
                        <button
                            type="button"
                            className={styles.accordionButton}
                            aria-expanded={openPanelId === panel.id}
                            aria-controls={`panel-${panel.id}`}
                            onClick={() => togglePanel(panel.id)}
                        >
                            {panel.label}
                            <ChevronDown aria-hidden="true"/>
                        </button>
                    </h2>
                    <div id={`panel-${panel.id}`} role="tabpanel" aria-labelledby={`tab-${panel.id}`} className={styles.panel} hidden={openPanelId !== panel.id}>
                        {panel.content}
                    </div>
                </section>
            ))}
        </div>
    );
};

export default ProductDetails;

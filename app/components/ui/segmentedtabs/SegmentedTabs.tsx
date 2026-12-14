import styles from './segmentedtabs.module.css';

export interface SegmentedTab<Value extends string>
{
    value:  Value;
    label:  string;
    count?: number;
}

interface SegmentedTabsProps<Value extends string>
{
    tabs:     SegmentedTab<Value>[];
    value:    Value;
    onChange: (value: Value) => void;
    label:    string;
}

// Pestañas en pastilla (Pedidos: Pendientes · Atendidos…; rangos del dashboard; Manual/Automática)
const SegmentedTabs = <Value extends string>({tabs, value, onChange, label}: SegmentedTabsProps<Value>) =>
(
    <div className={styles.tabs} role="tablist" aria-label={label}>
        {tabs.map(tab => (
            <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={tab.value === value}
                className={styles.tab}
                onClick={() => onChange(tab.value)}
            >
                {tab.label}
                {tab.count !== undefined && <span className={styles.count}>{tab.count}</span>}
            </button>
        ))}
    </div>
);

export default SegmentedTabs;

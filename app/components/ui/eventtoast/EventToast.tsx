'use client';

import Image from 'next/image';
import {toast} from 'sonner';
import styles from './eventtoast.module.css';

export interface EventToastProps
{
    id:       string | number;
    title:    string;
    message?: string;
    image?:   string;
    tone?:    'default' | 'success' | 'accent';
    action?:  {label: string; onClick: () => void};
}

// Card para eventos de negocio: agregado al carrito, escala desbloqueada, pedido enviado
const EventToast = ({id, title, message, image, tone = 'default', action}: EventToastProps) =>
{
    const handleAction = () =>
    {
        action?.onClick();
        toast.dismiss(id);
    };

    return (
        <div className={styles.card} data-tone={tone}>
            {image && <Image src={image} alt="" width={48} height={48} className={styles.thumb}/>}
            <div className={styles.body}>
                <p className={styles.title}>{title}</p>
                {message && <p className={styles.message}>{message}</p>}
            </div>
            {action && (
                <button type="button" className={styles.action} onClick={handleAction}>
                    {action.label}
                </button>
            )}
        </div>
    );
};

export default EventToast;

import PageHeader from '@/app/components/admin/pageheader/PageHeader';
import PanelCard from '@/app/components/admin/panelcard/PanelCard';
import Button from '@/app/components/ui/button/Button';

// 404 del panel: se queda con el menú lateral para que puedas seguir trabajando
export default function PanelNotFound()
{
    return (
        <>
            <PageHeader title="Esta pantalla aún no está lista" subtitle="Está en el menú, pero todavía la estamos construyendo."/>
            <PanelCard>
                <p>Mientras tanto puedes seguir en Productos, Secciones o Pedidos WhatsApp.</p>
                <div><Button href="/admin" variant="secondary">Ir al dashboard</Button></div>
            </PanelCard>
        </>
    );
}

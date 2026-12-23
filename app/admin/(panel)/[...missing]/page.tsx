import {notFound} from 'next/navigation';

// Cualquier ruta del panel que no existe cae aquí para mostrar el 404 dentro del panel
// (sin esto, Next usa el 404 de la tienda y parece que te sacó del admin)
export default function MissingPanelPage()
{
    notFound();
}

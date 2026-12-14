import {Box, GalleryHorizontal, Hourglass, ImageIcon, LayoutGrid, Layers, ListFilter, Ruler, ShoppingCart, TrendingUp, Zap, type LucideIcon} from 'lucide-react';
import {SectionType} from '@/app/interfaces/enums';

// Ícono de cada tipo de sección (los del Figma: bolt, cart, box, hourglass, trend, ruler, image)
const SECTION_TYPE_ICONS: Record<SectionType, LucideIcon> = {
    [SectionType.FLASH_SALE]:    Zap,
    [SectionType.VOLUME_DEAL]:   ShoppingCart,
    [SectionType.KIT]:           Box,
    [SectionType.LAST_UNITS]:    Hourglass,
    [SectionType.PRODUCT_RAIL]:  GalleryHorizontal,
    [SectionType.SHOP_BY_SIZE]:  Ruler,
    [SectionType.BANNER]:        ImageIcon,
    [SectionType.CATALOG]:       LayoutGrid,
    [SectionType.TOP_ORDERED]:   TrendingUp,
    [SectionType.BULK_SHOWCASE]: Layers,
    [SectionType.CATEGORIES]:    ListFilter,
};

interface SectionTypeIconProps
{
    type:       SectionType;
    className?: string;
}

const SectionTypeIcon = ({type, className}: SectionTypeIconProps) =>
{
    const Icon = SECTION_TYPE_ICONS[type];
    return <Icon className={className} strokeWidth={1.8} aria-hidden="true"/>;
};

export default SectionTypeIcon;

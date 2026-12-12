// Espejo de los enums del schema de Prisma (backend/prisma/schema.prisma)

export enum UserRole
{
    ADMIN  = 'ADMIN',
    EDITOR = 'EDITOR',
}

export enum ProductStatus
{
    DRAFT     = 'DRAFT',
    PUBLISHED = 'PUBLISHED',
    ARCHIVED  = 'ARCHIVED',
}

export enum AttributeType
{
    TEXT    = 'TEXT',
    NUMBER  = 'NUMBER',
    SELECT  = 'SELECT',
    BOOLEAN = 'BOOLEAN',
}

export enum WhatsAppOrderStatus
{
    SENT      = 'SENT',
    CONFIRMED = 'CONFIRMED',
    CANCELLED = 'CANCELLED',
}

export enum SectionType
{
    PRODUCT_RAIL = 'PRODUCT_RAIL',
    FLASH_SALE   = 'FLASH_SALE',
    VOLUME_DEAL  = 'VOLUME_DEAL',
    KIT          = 'KIT',
    LAST_UNITS   = 'LAST_UNITS',
    SHOP_BY_SIZE = 'SHOP_BY_SIZE',
    BANNER       = 'BANNER',
}

// ─── ETIQUETAS ─────────────────────────────────────────────────────────────────

export const USER_ROLE_LABELS: Record<UserRole, string> = {
    [UserRole.ADMIN]:  'Administrador',
    [UserRole.EDITOR]: 'Editor',
};

export const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = {
    [ProductStatus.DRAFT]:     'Borrador',
    [ProductStatus.PUBLISHED]: 'Publicado',
    [ProductStatus.ARCHIVED]:  'En papelera',
};

export const ORDER_STATUS_LABELS: Record<WhatsAppOrderStatus, string> = {
    [WhatsAppOrderStatus.SENT]:      'Enviado',
    [WhatsAppOrderStatus.CONFIRMED]: 'Vendido',
    [WhatsAppOrderStatus.CANCELLED]: 'Cancelado',
};

export const SECTION_TYPE_LABELS: Record<SectionType, string> = {
    [SectionType.PRODUCT_RAIL]: 'Riel de productos',
    [SectionType.FLASH_SALE]:   'Oferta relámpago',
    [SectionType.VOLUME_DEAL]:  'Compra por volumen',
    [SectionType.KIT]:          'Kits',
    [SectionType.LAST_UNITS]:   'Últimas unidades',
    [SectionType.SHOP_BY_SIZE]: 'Compra por medida',
    [SectionType.BANNER]:       'Banner',
};

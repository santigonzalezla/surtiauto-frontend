import type {AttributeType, ProductStatus, SectionType, UserRole, WhatsAppOrderStatus} from './enums';

// Formas de las respuestas de la API. Espejo de las entidades del backend (src/modules/*/entities):
// las fechas llegan como string ISO y los precios como number (COP sin decimales).
// Los cuerpos de las peticiones (DTOs) salen de api.generated.ts (pnpm api:types).

// ─── GENÉRICOS ─────────────────────────────────────────────────────────────────

export interface Paginated<Item>
{
    data:  Item[];
    total: number;
    page:  number;
    limit: number;
}

// ─── CATÁLOGO ──────────────────────────────────────────────────────────────────

export interface PriceTier
{
    minQuantity: number;
    unitPrice:   number;
}

export interface ProductImage
{
    id:        string;
    url:       string;
    alt:       string;
    width:     number;
    height:    number;
    sortOrder: number;
}

export interface Fitment
{
    make:     string;
    model:    string;
    yearFrom: number;
    yearTo:   number;
    engine:   string | null;
    position: string | null;
}

export interface ProductAttribute
{
    categoryAttributeId: string;
    key:                 string;
    name:                string;
    type:                AttributeType;
    unit:                string | null;
    options:             string[];
    isRequired:          boolean;
    value:               string | null;
}

export interface ProductFaq
{
    question: string;
    answer:   string;
}

export interface ProductCard
{
    id:               string;
    slug:             string;
    name:             string;
    sku:              string;
    brand:            string;
    shortDescription: string;
    basePrice:        number;
    compareAtPrice:   number | null;
    stock:            number;
    isInStock:        boolean;
    priceTiers:       PriceTier[];
    mainImage:        ProductImage | null;
    category:         {slug: string; name: string};
}

// ─── FACETAS DEL CATÁLOGO (GET product/facets) ─────────────────────────────────
// Cada faceta ignora su propio filtro: muestra cuántos quedarían al marcar la opción.

export interface FacetOption
{
    value: string;
    count: number;
}

export interface CategoryFacet
{
    slug:  string;
    name:  string;
    count: number;
}

export interface AttributeFacet
{
    key:     string;
    name:    string;
    unit:    string | null;
    options: FacetOption[];
}

export interface ProductFacets
{
    categories:       CategoryFacet[];
    brands:           FacetOption[];
    attributes:       AttributeFacet[];
    priceRange:       {min: number; max: number} | null;
    inStockCount:     number;
    volumePriceCount: number;
}

export interface ProductDetail extends ProductCard
{
    status:           ProductStatus;
    reference:        string | null;
    gtin:             string | null;
    description:      string | null;
    isFeatured:       boolean;
    sortOrder:        number;
    categoryId:       string;
    updatedAt:        string;
    deletedAt:        string | null;
    images:           ProductImage[];
    attributes:       ProductAttribute[];
    fitments:         Fitment[];
    faqs:             ProductFaq[];
}

export interface AdminProductCard extends ProductCard
{
    status: ProductStatus;
}

// Conteos del panel de productos ("248 productos · 7 sin stock · 12 borradores")
export interface ProductCatalogSummary
{
    total:      number;
    published:  number;
    drafts:     number;
    archived:   number;
    outOfStock: number;
    inTrash:    number;
}

export interface ProductSitemapEntry
{
    slug:      string;
    updatedAt: string;
    imageUrl:  string | null;
}

// GET /product/feed: base de los feeds de Google Merchant, Meta y OpenAI
export interface ProductFeedSource
{
    id:               string;
    slug:             string;
    name:             string;
    sku:              string;
    reference:        string | null;
    gtin:             string | null;
    brand:            string;
    shortDescription: string | null;
    basePrice:        number;
    compareAtPrice:   number | null;
    stock:            number;
    updatedAt:        string;
    category:         {name: string};
    imageUrls:        string[];
}

export interface Category
{
    id:           string;
    name:         string;
    slug:         string;
    description:  string | null;
    introText:    string | null;
    imageUrl:     string | null;
    sortOrder:    number;
    isActive:     boolean;
    updatedAt:    string;
    productCount: number;
}

// Usuario del panel (Usuarios): nunca trae el hash de la contraseña ni los datos de bloqueo
export interface PanelUser
{
    id:          string;
    email:       string;
    firstName:   string;
    lastName:    string;
    role:        UserRole;
    isActive:    boolean;
    lastLoginAt: string | null;
    createdAt:   string;
    // pending: enlace vigente sin usar · expired: venció y nunca ingresó · null: cuenta activada
    invitationStatus: 'pending' | 'expired' | null;
}

// Resultado de invitar o reenviar. inviteUrl llega solo si el correo no salió (envío apagado o falla)
export interface InvitationDelivery
{
    isEmailSent: boolean;
    sentTo:      string;
    expiresAt:   string;
    inviteUrl:   string | null;
}

export interface CreatedPanelUser extends PanelUser
{
    invitation: InvitationDelivery | null;
}

export interface CategoryAttribute
{
    id:           string;
    categoryId:   string;
    name:         string;
    key:          string;
    type:         AttributeType;
    unit:         string | null;
    options:      string[];
    isRequired:   boolean;
    isFilterable: boolean;
    sortOrder:    number;
}

export interface SearchResult
{
    data:  ProductCard[];
    total: number;
}

// ─── INICIO ────────────────────────────────────────────────────────────────────

export interface Section
{
    id:        string;
    type:      SectionType;
    title:     string;
    subtitle:  string | null;
    settings:  Record<string, unknown> | null;
    startsAt:  string | null;
    endsAt:    string | null;
    sortOrder: number;
    isActive:  boolean;
    products:  ProductCard[];
}

// Lo que hoy traería una sección automática (GET admin/section/rule-preview)
export interface SectionRulePreview
{
    total:    number;
    products: ProductCard[];
}

// Datos del comercio (Configuración → Datos de la tienda). Los legales son obligatorios en la tienda (Ley 1480, art. 50)
export interface StoreInfo
{
    name?:         string;
    legalName?:    string;
    taxId?:        string;
    address?:      string;
    city?:         string;
    email?:        string;
    privacyEmail?: string;
}

export interface SocialLinks
{
    instagram?: string;
    facebook?:  string;
    tiktok?:    string;
}

export interface WhatsAppSchedule
{
    days:     number[];   // 1 = lunes … 7 = domingo
    opensAt:  string;     // "08:00", hora de Colombia
    closesAt: string;
}

// Chat de ventas (Configuración → WhatsApp de ventas). El backend lo devuelve siempre completo
export interface WhatsAppSettings
{
    number:           string;   // 573001234567
    schedule:         WhatsAppSchedule;
    orderTemplate:    string;   // {items} {total} {pedido} {nota}
    helpTemplate:     string;   // {producto}
    afterHoursNotice: {isActive: boolean; text: string};
}

export interface PublicSettings
{
    storeInfo?:       StoreInfo;
    socialLinks?:     SocialLinks;
    announcementBar?: {text?: string; isActive?: boolean};
    shippingNotice?:  {text?: string};
    whatsapp?:        WhatsAppSettings;
}

// ─── PEDIDO POR WHATSAPP ───────────────────────────────────────────────────────

export interface QuotedLine
{
    productId:   string;
    productName: string;
    sku:         string;
    slug:        string;
    quantity:    number;
    unitPrice:   number;
    lineTotal:   number;
    stock:       number;
    nextTier:    PriceTier | null;
}

export interface OrderQuote
{
    lines:     QuotedLine[];
    total:     number;
    itemCount: number;
}

export interface CreatedOrder
{
    orderNumber: number;
    total:       number;
    whatsappUrl: string;
}

// basePrice y la escala son un snapshot del día del pedido (null en pedidos anteriores o productos sin escalas)
export interface WhatsAppOrderLine
{
    productId:       string;
    productName:     string;
    sku:             string;
    quantity:        number;
    unitPrice:       number;
    lineTotal:       number;
    basePrice:       number | null;
    tierMinQuantity: number | null;
    tierMaxQuantity: number | null;
    imageUrl:        string | null;
}

// numId es el número de pedido que ve el cliente en WhatsApp
export interface WhatsAppOrderSummary
{
    id:           string;
    numId:        number;
    status:       WhatsAppOrderStatus;
    customerName: string | null;
    customerNote: string | null;
    total:        number;
    itemCount:    number;
    confirmedAt:  string | null;
    createdAt:    string;
    updatedAt:    string;
    items:        WhatsAppOrderLine[];
}

// Conteos de la bandeja de pedidos (pestañas y subtítulo)
export interface OrderInboxSummary
{
    pending:     number;
    confirmed:   number;
    cancelled:   number;
    total:       number;
    recentDays:  number;
    recentCount: number;
}

export interface OrderCsvExport
{
    fileName: string;
    content:  string;
    rowCount: number;
}

// ─── SESIÓN ────────────────────────────────────────────────────────────────────

export interface SessionUser
{
    id:        string;
    email:     string;
    firstName: string;
    lastName:  string;
    role:      UserRole;
}

// ─── DASHBOARD ─────────────────────────────────────────────────────────────────

export interface ActivityComparison
{
    current:  number;
    previous: number;
}

export interface DashboardActivity
{
    days:           number;
    orders:         ActivityComparison;
    estimatedValue: ActivityComparison;
    volumeShare:    ActivityComparison;
    stock:          {outOfStock: number; published: number};
    daily:          {date: string; orders: number; total: number}[];
    topProducts:    {productId: string; name: string; units: number; imageUrl: string | null}[];
    recentOrders:   {id: string; numId: number; status: WhatsAppOrderStatus; itemCount: number; total: number; createdAt: string; productNames: string[]}[];
}

import ProductImage from '@/app/components/product/productimage/ProductImage';
import Badge from '@/app/components/ui/badge/Badge';
import Button from '@/app/components/ui/button/Button';
import {WhatsApp} from '@/app/components/svg';
import type {Section} from '@/app/interfaces/interfaces';
import {readLinkSetting, readTextSetting, type SectionLink} from '@/lib/home-sections.util';
import {buildWhatsAppLink} from '@/lib/whatsapp.util';
import {getStoreSettings} from '@/lib/store-settings';
import styles from './promobanner.module.css';

// Un enlace con href 'whatsapp' abre el chat de ventas con el título del banner ya escrito
interface BannerButtonProps
{
    link:           SectionLink;
    variant:        'primary' | 'secondary';
    bannerTitle:    string;
    whatsappNumber: string;
}

const BannerButton = ({link, variant, bannerTitle, whatsappNumber}: BannerButtonProps) =>
    link.href === 'whatsapp'
        ? <Button href={buildWhatsAppLink(whatsappNumber, `Hola, vi "${bannerTitle}" en la tienda y quiero más información.`)} isExternal variant={variant} size="large" icon={<WhatsApp/>}>{link.label}</Button>
        : <Button href={link.href} variant={variant} size="large">{link.label}</Button>;

// Banner promocional (Figma 39:3339). Ajustes: badge, imageUrl, primaryCta y secondaryCta ({label, href}).
const PromoBanner = async ({section}: {section: Section}) =>
{
    const {whatsapp} = await getStoreSettings();
    const titleId      = `section-${section.id}`;
    const badge        = readTextSetting(section, 'badge');
    const imageUrl     = readTextSetting(section, 'imageUrl') ?? section.products[0]?.mainImage?.url;
    const primaryCta   = readLinkSetting(section, 'primaryCta');
    const secondaryCta = readLinkSetting(section, 'secondaryCta');

    return (
        <section className={styles.promoBanner} aria-labelledby={titleId}>
            <div className={styles.banner}>
                <div className={styles.content}>
                    {badge && <Badge>{badge}</Badge>}
                    <h2 id={titleId} className={styles.title}>{section.title}</h2>
                    {section.subtitle && <p className={styles.text}>{section.subtitle}</p>}
                    {(primaryCta || secondaryCta) && (
                        <div className={styles.actions}>
                            {primaryCta && <BannerButton link={primaryCta} variant="primary" bannerTitle={section.title} whatsappNumber={whatsapp.number}/>}
                            {secondaryCta && <BannerButton link={secondaryCta} variant="secondary" bannerTitle={section.title} whatsappNumber={whatsapp.number}/>}
                        </div>
                    )}
                </div>
                <div className={styles.media} aria-hidden="true">
                    <span className={styles.circle}/>
                    {imageUrl && <span className={styles.image}><ProductImage src={imageUrl} alt="" sizes="(max-width: 768px) 100vw, 620px"/></span>}
                </div>
            </div>
        </section>
    );
};

export default PromoBanner;

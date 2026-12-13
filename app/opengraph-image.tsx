import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {ImageResponse} from 'next/og';
import {SITE_NAME} from '@/lib/constants';

// Vista previa al compartir el sitio (WhatsApp, Instagram, Facebook): 1200×630 y menos de 300 KB.
// ImageResponse no lee variables CSS: los colores son los mismos hex de globals.css.
const BRAND_COLORS = {navy: '#0B2545', navyMedium: '#13315C', orange: '#FF7A1A', white: '#FFFFFF', mutedInverse: '#A3ADBD'};

export const alt         = `${SITE_NAME}: repuestos y aseo automotriz con precio por volumen`;
export const size        = {width: 1200, height: 630};
export const contentType = 'image/png';

const PRICE_STEPS = [
    {range: '1–3 u',  price: '$ 320.000'},
    {range: '4–7 u',  price: '$ 299.000'},
    {range: '12+ u', price: '$ 269.000'},
];

// Satori no lee woff2 ni next/font: se le pasan los TTF de Inter (OFL) que viven en app/fonts/og
const loadFont = (fileName: string) => readFile(join(process.cwd(), 'app/fonts/og', fileName));

export default async function OpenGraphImage()
{
    const [semiBold, extraBold] = await Promise.all([loadFont('Inter-SemiBold.ttf'), loadFont('Inter-ExtraBold.ttf')]);

    return new ImageResponse(
        (
            <div style={{display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: '100%', height: '100%', padding: '72px 80px', fontFamily: 'Inter', fontWeight: 600, background: BRAND_COLORS.navy, color: BRAND_COLORS.white}}>
                <div style={{display: 'flex', alignItems: 'baseline', gap: 16, fontSize: 44, fontWeight: 800, letterSpacing: -1}}>
                    <span>SURTI</span>
                    <span style={{color: BRAND_COLORS.orange}}>AUTO</span>
                    <span style={{fontSize: 22, fontWeight: 600, color: BRAND_COLORS.mutedInverse}}>by Palermo</span>
                </div>

                <div style={{display: 'flex', flexDirection: 'column', gap: 20}}>
                    <div style={{display: 'flex', flexDirection: 'column', fontSize: 72, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2}}>
                        <span>Entre más llevas,</span>
                        <span style={{color: BRAND_COLORS.orange}}>menos pagas por unidad</span>
                    </div>
                    <span style={{fontSize: 30, color: BRAND_COLORS.mutedInverse}}>Repuestos y aseo automotriz · precio mayorista desde 4 unidades</span>
                </div>

                <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                    <div style={{display: 'flex', gap: 16}}>
                        {PRICE_STEPS.map((priceStep, stepIndex) => (
                            <div key={priceStep.range} style={{display: 'flex', flexDirection: 'column', padding: '14px 22px', borderRadius: 20, background: stepIndex === PRICE_STEPS.length - 1 ? BRAND_COLORS.orange : BRAND_COLORS.navyMedium}}>
                                <span style={{fontSize: 20, opacity: 0.85}}>{priceStep.range}</span>
                                <span style={{fontSize: 28, fontWeight: 700}}>{priceStep.price}</span>
                            </div>
                        ))}
                    </div>
                    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-end', fontSize: 26}}>
                        <span>Pide por WhatsApp</span>
                        <span style={{color: BRAND_COLORS.mutedInverse}}>Envíos a toda Colombia</span>
                    </div>
                </div>
            </div>
        ),
        {
            ...size,
            fonts: [
                {name: 'Inter', data: semiBold,  weight: 600, style: 'normal'},
                {name: 'Inter', data: extraBold, weight: 800, style: 'normal'},
            ],
        },
    );
}

import {Geist_Mono, Inter} from 'next/font/google';

// Inter para todo; Geist Mono solo para SKU y referencias (como en el Figma)
const inter = Inter({
    subsets:  ['latin'],
    variable: '--font-inter',
    display:  'swap',
});

const geistMono = Geist_Mono({
    subsets:  ['latin'],
    weight:   ['500'],
    variable: '--font-geist-mono',
    display:  'swap',
});

export const fontVariables = `${inter.variable} ${geistMono.variable}`;

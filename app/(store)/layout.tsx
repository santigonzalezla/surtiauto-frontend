import StoreShell from '@/app/components/store/storeshell/StoreShell';

export default function StoreLayout({children}: Readonly<{children: React.ReactNode}>)
{
    return <StoreShell>{children}</StoreShell>;
}

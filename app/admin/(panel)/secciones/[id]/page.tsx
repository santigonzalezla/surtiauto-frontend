import SectionEditor from '@/app/components/admin/sections/SectionEditor';

interface EditSectionPageProps
{
    params: Promise<{id: string}>;
}

export default async function EditSectionPage({params}: EditSectionPageProps)
{
    const {id} = await params;
    return <SectionEditor sectionId={id}/>;
}

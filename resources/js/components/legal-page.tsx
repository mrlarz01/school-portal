import { PageIntro, PublicLayout } from './public-layout';

type Props = {
    title: string;
    description: string;
    /** Changed by hand when the text changes, never worked out from today's date. */
    revised: string;
    sections: { title: string; text: string[] }[];
};

export function LegalPage({ title, description, revised, sections }: Props) {
    return (
        <PublicLayout title={title} description={description}>
            <PageIntro title={title} intro={description}>
                <p className="mt-6 text-sm text-muted">Last revised: {revised}</p>
            </PageIntro>
            <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-14 sm:px-6 sm:py-20">
                {sections.map((section) => (
                    <section key={section.title} className="grid gap-3 lg:grid-cols-3 lg:gap-8">
                        <h2 className="text-lg font-bold">{section.title}</h2>
                        <div className="grid max-w-2xl gap-3 lg:col-span-2">
                            {section.text.map((paragraph) => (
                                <p key={paragraph}>{paragraph}</p>
                            ))}
                        </div>
                    </section>
                ))}
            </div>
        </PublicLayout>
    );
}

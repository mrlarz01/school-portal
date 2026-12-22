import { Link, usePage } from '@inertiajs/react';
import { Icon } from './icon';
import { PageHead, SkipLink } from './page-head';
import { SchoolMark, useContacts } from './school';

type Props = {
    title: string;
    description: string;
    /** Changed by hand when the text changes, never worked out from today's date. */
    revised: string;
    sections: { title: string; text: string[] }[];
};

/** A document to read: a slim header with a way back, and one page of text. */
export function LegalPage({ title, description, revised, sections }: Props) {
    const { school } = usePage().props;
    const { address, phone, email } = useContacts();

    return (
        <div className="min-h-dvh bg-canvas">
            <PageHead title={title} description={description} />
            <SkipLink />
            <header className="surface-brand-deep shadow-float">
                <div className="mx-auto flex w-full max-w-225 items-center gap-3.5 px-4 py-7">
                    <Link
                        href="/"
                        aria-label="Back to the start page"
                        className="grid size-10 shrink-0 place-content-center rounded-control bg-white/15 hover:bg-white/5"
                    >
                        <Icon name="arrow-back" />
                    </Link>
                    <SchoolMark className="size-10.5 rounded-full" />
                    <div>
                        <h1 className="text-xl leading-tight font-bold">{title}</h1>
                        <p className="text-sm text-white/85">{school.school_name}</p>
                    </div>
                </div>
            </header>
            <main id="content" tabIndex={-1} className="mx-auto w-full max-w-221 px-4 py-10 outline-none">
                <div className="rounded-card border border-line bg-surface p-5 shadow-card sm:p-9">
                    <p className="text-muted italic">Last revised: {revised}</p>
                    <p className="mt-3 text-muted">{description}</p>
                    {sections.map((section, index) => (
                        <section key={section.title} className="mt-8">
                            <h2 className="border-b border-line pb-2.5 text-xl font-bold">
                                {index + 1}. {section.title}
                            </h2>
                            <div className="mt-4 grid gap-3 leading-7">
                                {section.text.map((paragraph) => (
                                    <p key={paragraph}>{paragraph}</p>
                                ))}
                            </div>
                        </section>
                    ))}
                    <address className="mt-9 grid gap-1.5 rounded-control border border-line bg-field p-5 text-muted not-italic">
                        <strong className="text-ink">{school.school_name}</strong>
                        {address && <span>{address.text}</span>}
                        {phone && <a href={phone.href}>{phone.text}</a>}
                        {email && <a href={email.href}>{email.text}</a>}
                    </address>
                </div>
            </main>
        </div>
    );
}

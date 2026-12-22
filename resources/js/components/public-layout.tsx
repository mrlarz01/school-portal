import { Head, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import type {} from '../types';
import { telLink } from '../lib/enquiry';
import { ButtonLink } from './button';
import { Drawer } from './drawer';

type Props = {
    /** Left out on the landing page, which is titled by the school's name. */
    title?: string;
    description: string;
    children: ReactNode;
};

const navigation = [
    { href: '/about', label: 'About' },
    { href: '/#facilities', label: 'Facilities' },
    { href: '/admission', label: 'Admission' },
    { href: '/contact', label: 'Contact' },
];

const wrap = 'mx-auto w-full max-w-6xl px-4 sm:px-6';

/** The frame around every public page. */
export function PublicLayout({ title, description, children }: Props) {
    const { props, url } = usePage();
    const { school, origin, user } = props;
    const path = url.split(/[?#]/)[0] ?? '/';
    const fullTitle = title ? `${title} · ${school.school_name}` : school.school_name;
    const portal = user ? { href: '/app', label: 'Open portal' } : { href: '/login', label: 'Sign in' };

    return (
        <div className="flex min-h-dvh flex-col bg-surface">
            <Head>
                <title>{fullTitle}</title>
                <meta head-key="description" name="description" content={description} />
                <link head-key="canonical" rel="canonical" href={origin + path} />
                <meta head-key="og:type" property="og:type" content="website" />
                <meta head-key="og:title" property="og:title" content={fullTitle} />
                <meta head-key="og:description" property="og:description" content={description} />
                <meta head-key="og:url" property="og:url" content={origin + path} />
            </Head>

            <a
                href="#content"
                className="sr-only z-20 rounded-control bg-surface px-4 py-3 font-semibold focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
            >
                Skip to content
            </a>

            {/* No box of its own, so the bar inside can stick to the whole page. */}
            <header className="contents">
                {(school.admissions_note || school.contact_phone || school.office_hours) && (
                    <div className="hidden bg-brand-dark text-sm text-white md:block">
                        <div className={`${wrap} flex justify-between gap-6 py-2`}>
                            <p className="font-semibold">{school.admissions_note}</p>
                            <p className="flex gap-6">
                                {school.office_hours && <span>{school.office_hours}</span>}
                                {school.contact_phone && (
                                    <a href={telLink(school.contact_phone)} className="hover:underline">
                                        {school.contact_phone}
                                    </a>
                                )}
                            </p>
                        </div>
                    </div>
                )}

                <div className="sticky top-0 z-10 border-b border-line bg-surface">
                    <div className={`${wrap} flex min-h-18 items-center justify-between gap-4`}>
                        <Link href="/" className="border-l-4 border-brand pl-3 leading-tight">
                            <span className="block font-bold">{school.school_name}</span>
                            {school.tagline && <span className="text-sm text-muted">{school.tagline}</span>}
                        </Link>

                        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
                            {navigation.map(({ href, label }) => (
                                <Link
                                    key={href}
                                    href={href}
                                    aria-current={href === path ? 'page' : undefined}
                                    className="border-b-2 border-transparent px-3 py-2 text-sm font-semibold hover:border-line aria-[current=page]:border-brand"
                                >
                                    {label}
                                </Link>
                            ))}
                        </nav>

                        <div className="hidden gap-3 lg:flex">
                            <ButtonLink href={portal.href} variant="secondary">
                                {portal.label}
                            </ButtonLink>
                            <ButtonLink href="/admission">Apply</ButtonLink>
                        </div>

                        <div className="lg:hidden">
                            <Drawer trigger="Menu" title="Menu">
                                <nav aria-label="Main">
                                    <ul className="divide-y divide-line border-y border-line">
                                        {navigation.map(({ href, label }) => (
                                            <li key={href}>
                                                <Link
                                                    href={href}
                                                    aria-current={href === path ? 'page' : undefined}
                                                    className="block py-3 font-semibold aria-[current=page]:text-brand-dark aria-[current=page]:underline"
                                                >
                                                    {label}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </nav>
                                <div className="grid gap-3">
                                    <ButtonLink href="/admission">Apply</ButtonLink>
                                    <ButtonLink href={portal.href} variant="secondary">
                                        {portal.label}
                                    </ButtonLink>
                                </div>
                            </Drawer>
                        </div>
                    </div>
                </div>
            </header>

            <main id="content" tabIndex={-1} className="flex-1 outline-none">
                {children}
            </main>

            <footer className="border-t border-line bg-canvas">
                <div className={`${wrap} grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-3`}>
                    <div className="self-start border-l-4 border-brand pl-4">
                        <p className="text-lg font-bold">{school.school_name}</p>
                        {school.tagline && <p className="text-muted">{school.tagline}</p>}
                    </div>
                    <FooterLinks title="Explore" links={[...navigation, portal]} />
                    <div>
                        <h2 className="font-bold">Contact</h2>
                        <ul className="mt-3 grid gap-2 text-muted">
                            {school.address && <li>{school.address}</li>}
                            {school.office_hours && <li>{school.office_hours}</li>}
                            {school.contact_phone && (
                                <li>
                                    <a className="hover:underline" href={telLink(school.contact_phone)}>
                                        {school.contact_phone}
                                    </a>
                                </li>
                            )}
                            {school.contact_email && (
                                <li>
                                    <a className="hover:underline" href={`mailto:${school.contact_email}`}>
                                        {school.contact_email}
                                    </a>
                                </li>
                            )}
                        </ul>
                    </div>
                </div>
                <div className="border-t border-line text-sm text-muted">
                    <div className={`${wrap} flex flex-wrap justify-between gap-x-6 gap-y-2 py-5`}>
                        <p>
                            © {new Date().getFullYear()} {school.school_name}
                        </p>
                        <p className="flex gap-6">
                            <Link className="hover:underline" href="/privacy-policy">
                                Privacy
                            </Link>
                            <Link className="hover:underline" href="/terms-and-conditions">
                                Terms
                            </Link>
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
}

function FooterLinks({ title, links }: { title: string; links: { href: string; label: string }[] }) {
    return (
        <nav aria-label={title}>
            <h2 className="font-bold">{title}</h2>
            <ul className="mt-3 grid gap-2 text-muted">
                {links.map(({ href, label }) => (
                    <li key={href}>
                        <Link className="hover:underline" href={href}>
                            {label}
                        </Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
}

/** The title area at the top of a page. */
export function PageIntro({
    title,
    intro,
    children,
}: {
    title: string;
    intro?: string | null;
    children?: ReactNode;
}) {
    return (
        <div className="border-b border-line bg-canvas">
            <div className={`${wrap} py-12 sm:py-16`}>
                <h1 className="max-w-3xl text-5xl font-bold tracking-tight text-balance">{title}</h1>
                {intro && <p className="mt-5 max-w-2xl text-lg text-muted">{intro}</p>}
                {children}
            </div>
        </div>
    );
}

/** Heading on the left, content on the right; stacked on small screens. */
export function Section({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
    return (
        <section id={id} className="border-b border-line last:border-b-0">
            <div className={`${wrap} grid gap-8 py-14 sm:py-20 lg:grid-cols-3`}>
                <h2 className="text-3xl font-bold tracking-tight text-balance">{title}</h2>
                <div className="lg:col-span-2">{children}</div>
            </div>
        </section>
    );
}

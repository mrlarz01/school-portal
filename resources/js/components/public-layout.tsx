import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useScrolled } from '../lib/use-scrolled';
import type { Statistic } from '../types';
import { ButtonLink } from './button';
import { ImageCredit, Photo, Statistics } from './content';
import { Drawer } from './drawer';
import { Icon } from './icon';
import { PageHead, SkipLink } from './page-head';
import { ContactLine, SchoolMark, useContacts } from './school';

type Props = {
    /** Left out on the landing page, which is titled by the school's name. */
    title?: string;
    description: string;
    /** Every image on the page, so that their maker is named where the licence asks for it. */
    images?: (string | null | undefined)[];
    children: ReactNode;
};

const navigation = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About' },
    { href: '/#facilities', label: 'Facilities' },
    { href: '/#testimonials', label: 'Testimonials' },
    { href: '/contact', label: 'Contact' },
];

function usePortalLink() {
    const { user } = usePage().props;

    return user ? { href: '/app', label: 'Open portal' } : { href: '/login', label: 'Login portal' };
}

/** The frame around every public page. */
export function PublicLayout({ title, description, images = [], children }: Props) {
    return (
        <div className="flex min-h-dvh flex-col">
            <PageHead title={title} description={description} />
            <SkipLink />
            {/* No box of its own, so the bar inside can stick to the whole page. */}
            <header className="contents">
                <TopBar />
                <MainBar />
            </header>
            <main id="content" tabIndex={-1} className="flex-1 outline-none">
                {children}
            </main>
            <Footer images={images} />
        </div>
    );
}

function TopBar() {
    const { school } = usePage().props;
    const { phone, email, hours, whatsapp } = useContacts();

    if (!phone && !email && !hours && !school.admissions_note) return null;

    return (
        <div className="surface-brand hidden text-sm md:block">
            <div className="wrap flex min-h-12 items-center justify-between gap-6">
                <ul className="flex gap-5">
                    {[phone, email].map(
                        (contact) =>
                            contact && (
                                <li key={contact.label}>
                                    <a
                                        href={contact.href}
                                        className="flex items-center gap-2 py-1 hover:underline"
                                    >
                                        <Icon name={contact.icon} className="size-3.5" />
                                        {contact.text}
                                    </a>
                                </li>
                            ),
                    )}
                    {hours && (
                        <li className="hidden items-center gap-2 xl:flex">
                            <Icon name="clock" className="size-3.5" />
                            {hours.text}
                        </li>
                    )}
                </ul>
                <div className="flex items-center gap-3">
                    {school.admissions_note && (
                        <p className="hidden items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-0.5 font-semibold lg:flex">
                            <Dot />
                            {school.admissions_note}
                        </p>
                    )}
                    {whatsapp && <WhatsAppCircle className="size-7" />}
                </div>
            </div>
        </div>
    );
}

const Dot = () => <span aria-hidden="true" className="size-2 rounded-full bg-white ring-4 ring-white/20" />;

function WhatsAppCircle({ className }: { className: string }) {
    const { whatsapp } = useContacts();

    return (
        whatsapp && (
            <a
                href={whatsapp.href}
                aria-label="Chat on WhatsApp"
                className={`grid place-content-center rounded-full border border-current/25 bg-current/10 hover:bg-current/5 ${className}`}
            >
                <Icon name="whatsapp" className="size-4" />
            </a>
        )
    );
}

function PortalLink() {
    const portal = usePortalLink();

    return (
        <Link
            href={portal.href}
            className="inline-flex min-h-10 items-center justify-center gap-2.5 rounded-full bg-brand py-1 pr-1.5 pl-4.5 text-sm font-semibold text-white shadow-brand hover:bg-brand-dark"
        >
            {portal.label}
            <span className="grid size-7 place-content-center rounded-full bg-white/20">
                <Icon name="arrow-forward" className="size-4" />
            </span>
        </Link>
    );
}

/** Full width at the top of the page; a floating bar once the page is scrolled. */
function MainBar() {
    const { props, url } = usePage();
    const { school } = props;
    const path = url.split(/[?#]/)[0] ?? '/';
    const scrolled = useScrolled();

    return (
        <div className="pointer-events-none sticky top-0 z-20 h-17">
            <div
                className={`pointer-events-auto border-line bg-surface transition-all duration-200 ${
                    scrolled
                        ? 'h-full border-b shadow-float lg:mx-auto lg:h-15 lg:w-[89vw] lg:max-w-388 lg:translate-y-2.5 lg:rounded-full lg:border lg:px-5'
                        : 'h-full border-b shadow-card'
                }`}
            >
                <div
                    className={`wrap flex h-full items-center justify-between gap-4 ${scrolled ? 'lg:w-full' : ''}`}
                >
                    <Link href="/" className="flex min-w-0 items-center gap-2.5 leading-tight">
                        <SchoolMark />
                        <span className="min-w-0">
                            <span className="block truncate text-lg font-bold tracking-tight">
                                {school.school_name}
                            </span>
                            {school.tagline && (
                                <span
                                    className={`hidden truncate text-xs text-muted ${scrolled ? 'md:block lg:hidden' : 'md:block'}`}
                                >
                                    {school.tagline}
                                </span>
                            )}
                        </span>
                    </Link>

                    <nav aria-label="Main" className="hidden items-center lg:flex xl:gap-1">
                        {navigation.map(({ href, label }) => (
                            <Link
                                key={href}
                                href={href}
                                aria-current={href === path ? 'page' : undefined}
                                className="relative rounded-full px-3 py-2 text-sm font-medium text-muted hover:text-ink aria-[current=page]:bg-brand-tint aria-[current=page]:font-semibold aria-[current=page]:text-brand-dark aria-[current=page]:after:absolute aria-[current=page]:after:bottom-0.5 aria-[current=page]:after:left-1/2 aria-[current=page]:after:h-0.5 aria-[current=page]:after:w-4 aria-[current=page]:after:-translate-x-1/2 aria-[current=page]:after:rounded-full aria-[current=page]:after:bg-brand xl:px-3.5"
                            >
                                {label}
                            </Link>
                        ))}
                    </nav>

                    <div className="flex items-center gap-2">
                        <div className="hidden lg:block">
                            <ButtonLink href="/admission" variant="small">
                                Admissions
                            </ButtonLink>
                        </div>
                        <div className="hidden md:block">
                            <PortalLink />
                        </div>
                        <div className="lg:hidden">
                            <Drawer trigger="Menu" title={school.school_name}>
                                <nav aria-label="Main">
                                    <ul className="divide-y divide-line border-b border-line">
                                        {[...navigation, { href: '/admission', label: 'Admissions' }].map(
                                            ({ href, label }) => (
                                                <li key={href}>
                                                    <Link
                                                        href={href}
                                                        aria-current={href === path ? 'page' : undefined}
                                                        className="flex min-h-14 items-center justify-between gap-4 px-1 text-lg font-medium aria-[current=page]:font-bold aria-[current=page]:text-brand-dark"
                                                    >
                                                        {label}
                                                        <Icon
                                                            name="arrow-forward"
                                                            className="size-4.5 text-muted"
                                                        />
                                                    </Link>
                                                </li>
                                            ),
                                        )}
                                    </ul>
                                </nav>
                                <div className="mt-auto grid gap-4 pt-6">
                                    <PortalLink />
                                    <div className="text-brand-dark">
                                        <WhatsAppCircle className="size-11" />
                                    </div>
                                </div>
                            </Drawer>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function Footer({ images }: { images: (string | null | undefined)[] }) {
    const { school, classes } = usePage().props;
    const { address, phone, email, hours } = useContacts();
    const portal = usePortalLink();

    return (
        <footer className="surface-brand-deep">
            <div className="wrap grid gap-x-8 gap-y-9 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.25fr] lg:py-16">
                <div className="sm:max-w-96">
                    <p className="flex items-center gap-2.5 text-xl font-bold tracking-tight">
                        <SchoolMark className="size-10.5" />
                        {school.school_name}
                    </p>
                    <p className="mt-4 text-sm text-white/85">{school.footer_text ?? school.tagline}</p>
                    <div className="mt-5 grid justify-items-start gap-5">
                        <WhatsAppCircle className="size-9.5" />
                        <ButtonLink href={portal.href} variant="inverse">
                            {portal.label}
                            <Icon name="arrow-forward" className="size-4.5" />
                        </ButtonLink>
                    </div>
                </div>
                <nav aria-labelledby="footer-links">
                    <FooterTitle id="footer-links">Quick links</FooterTitle>
                    <ul className="grid gap-1.5 text-sm text-white/85">
                        {[
                            { href: '/about', label: 'About us' },
                            { href: '/#facilities', label: 'Facilities' },
                            { href: '/admission', label: 'Admissions' },
                            { href: '/contact', label: 'Contact' },
                        ].map(({ href, label }) => (
                            <li key={href}>
                                <Link className="inline-block py-0.5 hover:underline" href={href}>
                                    {label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
                {classes.length > 0 && (
                    <div>
                        <FooterTitle>Classes</FooterTitle>
                        <ul className="grid gap-1.5 text-sm text-white/85">
                            {classes.map((name) => (
                                <li key={name} className="py-0.5">
                                    {name}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
                {(address || phone || email || hours) && (
                    <div>
                        <FooterTitle>Contact us</FooterTitle>
                        <dl className="grid gap-3.5">
                            {[address, phone, email, hours].map(
                                (contact) =>
                                    contact && <ContactLine key={contact.label} contact={contact} dark />,
                            )}
                        </dl>
                    </div>
                )}
            </div>
            <div className="border-t border-white/15 bg-black/25 text-sm text-white/85">
                <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4">
                    <div>
                        <p>
                            © {new Date().getFullYear()} {school.school_name}. All rights reserved.
                        </p>
                        <ImageCredit images={images} />
                    </div>
                    <div className="flex items-center gap-4">
                        <Link className="py-1 hover:underline" href="/privacy-policy">
                            Privacy policy
                        </Link>
                        <Link className="py-1 hover:underline" href="/terms-and-conditions">
                            Terms
                        </Link>
                        <button
                            type="button"
                            aria-label="Back to top"
                            onClick={() => window.scrollTo({ top: 0 })}
                            className="grid size-9 place-content-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/5"
                        >
                            <Icon name="arrow-up" className="size-4.5" />
                        </button>
                    </div>
                </div>
            </div>
        </footer>
    );
}

function FooterTitle({ id, children }: { id?: string; children: ReactNode }) {
    return (
        <h2
            id={id}
            className="mb-5 font-bold after:mt-2.5 after:block after:h-0.5 after:w-6.5 after:rounded-full after:bg-white/60"
        >
            {children}
        </h2>
    );
}

function Breadcrumb({ here }: { here: string }) {
    return (
        <nav aria-label="Breadcrumb">
            <ol className="flex gap-2.5 text-sm">
                <li>
                    <Link href="/" className="hover:underline">
                        Home
                    </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="font-bold">
                    {here}
                </li>
            </ol>
        </nav>
    );
}

type HeroProps = {
    title: string;
    text?: string | null;
    /** This page's name in the breadcrumb. The landing page has none. */
    here?: string;
    /** A short word in a pill, and a line beside it. */
    badge: [string, string | null];
    image: string | null;
    alt: string;
    statistics?: Statistic[];
    children: ReactNode;
};

/** The large card that opens a page: text on the left, a photo fading in on the right. */
export function Hero({ title, text, here, badge, image, alt, statistics = [], children }: HeroProps) {
    return (
        <div className="wrap pt-3.5 lg:pt-5.5">
            <div className="overflow-hidden rounded-panel shadow-card">
                <div className="relative bg-canvas bg-linear-100 from-brand-tint to-canvas to-45% lg:grid lg:min-h-[29rem] lg:items-center">
                    {image && (
                        <Photo
                            src={image}
                            alt={alt}
                            eager
                            className="h-60 lg:absolute lg:inset-y-0 lg:right-0 lg:h-full lg:w-3/5 lg:mask-l-from-60% lg:mask-l-to-100%"
                        />
                    )}
                    <div className="relative p-7 sm:py-9 lg:w-1/2 lg:p-12">
                        {here && (
                            <div className="mb-4">
                                <Breadcrumb here={here} />
                            </div>
                        )}
                        <p className="mb-5 inline-flex max-w-full items-center gap-2.5 rounded-full border border-control bg-white/80 p-1 pr-4 text-sm text-muted">
                            <span className="shrink-0 rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white">
                                {badge[0]}
                            </span>
                            {badge[1]}
                        </p>
                        <h1 className="max-w-[13em] text-6xl font-extrabold tracking-tight text-balance">
                            {title}
                        </h1>
                        {text && <p className="mt-5 max-w-md text-muted">{text}</p>}
                        <div className="mt-7 flex flex-wrap gap-3">{children}</div>
                    </div>
                </div>
                <Statistics items={statistics} />
            </div>
        </div>
    );
}

/** The dark band that opens a form page. What follows overlaps its lower edge. */
export function PageBand({
    title,
    here,
    intro,
    children,
}: {
    title: string;
    here: string;
    intro: string;
    children: ReactNode;
}) {
    return (
        <div className="bg-canvas">
            <div className="surface-brand-deep">
                <div className="wrap pt-9 pb-24">
                    <Breadcrumb here={here} />
                    <h1 className="mt-7 text-4xl font-extrabold tracking-tight">{title}</h1>
                    <p className="mt-3 max-w-xl text-white/85">{intro}</p>
                </div>
            </div>
            <div className="wrap relative -mt-18 pb-14 sm:pb-20">{children}</div>
        </div>
    );
}

type SectionProps = {
    id?: string;
    title: string;
    intro?: string;
    /** Grey behind the section, to set it apart from its neighbours. */
    shaded?: boolean;
    children: ReactNode;
};

/** A section under a centred heading. */
export function Section({ id, title, intro, shaded = false, children }: SectionProps) {
    return (
        <section id={id} className={shaded ? 'bg-canvas' : undefined}>
            <div className="wrap py-14 sm:py-20">
                <div className="mx-auto mb-10 max-w-lg text-center sm:mb-14">
                    <h2 className="text-3xl font-bold tracking-tight text-balance">{title}</h2>
                    {intro && <p className="mt-3 text-muted">{intro}</p>}
                </div>
                {children}
            </div>
        </section>
    );
}

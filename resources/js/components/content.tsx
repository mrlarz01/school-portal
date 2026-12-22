import { usePage } from '@inertiajs/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { averageRating, initials } from '../lib/testimonials';
import type { Described, Faq, NewsItem, Statistic, Testimonial } from '../types';
import { Accordion } from './accordion';
import { ButtonLink } from './button';
import { Icon, type IconName } from './icon';
import { ContactLine, Eyebrow, useContacts } from './school';

type PhotoProps = {
    src: string;
    /** Empty when the text beside the photo already says what it shows. */
    alt: string;
    className?: string;
    /** For the first photo on a page. The rest load as the visitor gets near. */
    eager?: boolean;
};

/** An image that becomes a plain panel with its caption if the file is missing. */
export function Photo({ src, alt, className = '', eager = false }: PhotoProps) {
    const image = useRef<HTMLImageElement>(null);
    const [missing, setMissing] = useState(false);

    // The error can happen before React is listening on a server-made page.
    useEffect(() => {
        if (image.current?.complete && image.current.naturalWidth === 0) setMissing(true);
    }, []);

    if (missing) {
        return (
            <div className={`grid w-full place-content-center bg-brand-tint p-6 text-center ${className}`}>
                <p className="font-semibold text-brand-dark">{alt}</p>
            </div>
        );
    }

    return (
        <img
            ref={image}
            src={src}
            alt={alt}
            loading={eager ? undefined : 'lazy'}
            onError={() => setMissing(true)}
            className={`w-full object-cover ${className}`}
        />
    );
}

/** The example images may only be used if their maker is named. A school's own images need no credit. */
export function ImageCredit({ images }: { images: (string | null | undefined)[] }) {
    if (!images.some((image) => image?.startsWith('/images/example/'))) return null;

    return (
        <p>
            AI-generated example images. Designed by{' '}
            <a href="https://www.magnific.com" className="underline underline-offset-4">
                Magnific
            </a>
            .
        </p>
    );
}

export function Statistics({ items }: { items: Statistic[] }) {
    if (items.length === 0) return null;

    return (
        <dl className="surface-brand px-9 py-3 text-center lg:flex lg:px-10 lg:py-9">
            {items.map(({ value, label }) => (
                <div
                    key={label}
                    className="flex flex-1 flex-col-reverse border-white/20 py-4 not-first:border-t lg:py-0 lg:not-first:border-t-0 lg:not-first:border-l"
                >
                    <dt className="text-sm tracking-wider text-white/85 uppercase before:mx-auto before:my-2.5 before:block before:h-0.5 before:w-6.5 before:rounded-full before:bg-white/40">
                        {label}
                    </dt>
                    <dd className="text-3xl font-extrabold tracking-tight">{value}</dd>
                </div>
            ))}
        </dl>
    );
}

/** Icons in a row, each over a short text. */
export function Facilities({ items }: { items: Described[] }) {
    return (
        <ul className="flex flex-wrap justify-center gap-x-[2.4%] gap-y-11">
            {items.map(({ name, description }) => (
                <li key={name} className="w-full px-4 text-center sm:w-[45%] lg:w-[18%] lg:px-0">
                    <span className="mx-auto grid size-11.5 place-content-center rounded-full bg-brand text-white shadow-brand">
                        <Icon name="book" className="size-5.5" />
                    </span>
                    <h3 className="mt-4 text-lg font-bold">{name}</h3>
                    <p className="mx-auto mt-1.5 max-w-56 text-sm text-muted">{description}</p>
                </li>
            ))}
        </ul>
    );
}

/** A line across the page that carries the school's name. */
export function Divider() {
    const { school } = usePage().props;
    const line = 'h-px max-w-32 flex-1 bg-control';
    const dot = 'size-1.5 shrink-0 rounded-full bg-brand';

    return (
        <div aria-hidden="true" className="wrap flex items-center justify-center pb-14">
            <span className={line} />
            <span className={dot} />
            <span className="mx-1.5 flex items-center gap-2 rounded-full border border-control px-3.5 py-1 text-xs font-medium text-muted">
                <span className={dot} />
                {school.school_name}
            </span>
            <span className={dot} />
            <span className={line} />
        </div>
    );
}

const strengthIcons: IconName[] = ['people', 'check', 'book', 'school'];

export function StrengthCards({ items }: { items: Described[] }) {
    return (
        <ul className="grid gap-5.5 sm:grid-cols-2 lg:grid-cols-4">
            {items.map(({ name, description }, index) => (
                <li key={name} className="rounded-card border border-line bg-surface p-7 shadow-card">
                    <IconTile name={strengthIcons[index % strengthIcons.length]!} />
                    <h3 className="mt-4 text-lg font-bold">{name}</h3>
                    <p className="mt-1.5 text-sm text-muted">{description}</p>
                </li>
            ))}
        </ul>
    );
}

export function IconTile({ name }: { name: IconName }) {
    return (
        <span className="grid size-12.5 place-content-center rounded-control bg-brand text-white shadow-brand">
            <Icon name={name} className="size-6" />
        </span>
    );
}

function Stars({ rating }: { rating: number }) {
    return (
        <span role="img" aria-label={`${rating} out of 5 stars`} className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => (
                <Icon
                    key={star}
                    name="star"
                    className={`size-5.5 ${star <= Math.round(rating) ? 'text-star' : 'text-control'}`}
                />
            ))}
        </span>
    );
}

/** One quote at a time, chosen with the arrows or by name. */
export function Testimonials({ items }: { items: Testimonial[] }) {
    const [current, setCurrent] = useState(0);
    const average = averageRating(items);
    const move = (by: number) => setCurrent((current + by + items.length) % items.length);
    const arrow =
        'grid size-11 place-content-center rounded-full border border-line bg-surface shadow-card hover:bg-brand-tint';

    if (items.length === 0) return null;

    return (
        <section
            id="testimonials"
            className="bg-canvas bg-radial-[60%_90%_at_100%_0%] from-brand/10 to-transparent"
        >
            <div className="wrap grid items-center gap-x-16 gap-y-12 py-14 sm:py-24 lg:grid-cols-[1fr_1.25fr]">
                <div>
                    <Eyebrow>Testimonials</Eyebrow>
                    <h2 className="text-3xl font-bold tracking-tight">What parents say</h2>
                    <p className="mt-3 max-w-sm text-muted">
                        In their own words, from families with a child in the school.
                    </p>
                    {average && (
                        <div className="mt-6 inline-flex items-center gap-3 rounded-card border border-line bg-surface px-5 py-4 shadow-card">
                            <span className="text-3xl font-extrabold text-brand-dark">
                                {average.score.toFixed(1)}
                            </span>
                            <span className="text-sm text-muted">
                                <Stars rating={average.score} />
                                from {average.count} {average.count === 1 ? 'family' : 'families'}
                            </span>
                        </div>
                    )}
                    {items.length > 1 && (
                        <div className="mt-6 flex gap-2.5">
                            <button
                                type="button"
                                aria-label="Previous quote"
                                className={arrow}
                                onClick={() => move(-1)}
                            >
                                <Icon name="chevron-left" />
                            </button>
                            <button
                                type="button"
                                aria-label="Next quote"
                                className={arrow}
                                onClick={() => move(1)}
                            >
                                <Icon name="chevron-right" />
                            </button>
                        </div>
                    )}
                </div>

                <div className="min-w-0">
                    <div
                        aria-live="polite"
                        className="relative rounded-panel border border-line bg-surface p-6.5 shadow-card sm:p-10"
                    >
                        <span className="absolute -top-5.5 left-6.5 grid size-11 place-content-center rounded-full bg-brand text-white shadow-brand sm:left-10">
                            <Icon name="quote" className="size-6" />
                        </span>
                        {items.map(({ quote, name, relation, rating }, index) => (
                            <figure key={name} hidden={index !== current}>
                                {rating && <Stars rating={Number(rating)} />}
                                <blockquote className="mt-5 text-lg leading-relaxed sm:text-xl">
                                    {quote}
                                </blockquote>
                                <figcaption className="mt-7 flex items-center gap-3 border-t border-line pt-5">
                                    <span
                                        aria-hidden="true"
                                        className="surface-brand grid size-11.5 shrink-0 place-content-center rounded-full font-bold"
                                    >
                                        {initials(name)}
                                    </span>
                                    <span>
                                        <span className="block font-bold">{name}</span>
                                        <span className="text-sm text-muted">{relation}</span>
                                    </span>
                                </figcaption>
                            </figure>
                        ))}
                    </div>
                    {items.length > 1 && (
                        <div className="mt-4 flex flex-wrap gap-2.5">
                            {items.map(({ name }, index) => (
                                <button
                                    key={name}
                                    type="button"
                                    aria-pressed={index === current}
                                    onClick={() => setCurrent(index)}
                                    className="group flex items-center gap-2 rounded-full border border-line bg-surface p-1 pr-4 text-sm font-medium text-muted hover:text-ink aria-pressed:border-brand aria-pressed:font-semibold aria-pressed:text-brand-dark aria-pressed:shadow-brand"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="grid size-7 place-content-center rounded-full bg-brand-tint text-xs font-bold text-brand-dark group-aria-pressed:bg-brand group-aria-pressed:text-white"
                                    >
                                        {initials(name)}
                                    </span>
                                    {name}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}

// Fixed locale and zone, so the server and every browser print the same date.
const date = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });

export function NewsCards({ items }: { items: NewsItem[] }) {
    return (
        <ul className="grid items-start gap-6.5 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
                <li
                    key={item.title}
                    className="overflow-hidden rounded-card border border-line bg-surface shadow-card"
                >
                    <div className="relative h-50 bg-canvas lg:h-60">
                        {item.image && <Photo src={item.image} alt="" className="h-full" />}
                        <time
                            dateTime={item.date}
                            className="absolute bottom-3 left-3 rounded-full bg-surface px-3.5 py-1 text-xs font-semibold shadow-float"
                        >
                            {date.format(new Date(item.date))}
                        </time>
                    </div>
                    <div className="p-4.5">
                        <h3 className="text-lg font-bold">{item.title}</h3>
                        <p className="mt-2 text-sm text-muted">{item.summary}</p>
                        {item.body && (
                            <details className="group mt-3 text-sm">
                                <summary className="inline-flex list-none items-center gap-2 py-1 font-semibold text-brand-dark hover:underline [&::-webkit-details-marker]:hidden">
                                    <span>
                                        Read more<span className="sr-only"> about {item.title}</span>
                                    </span>
                                    <Icon
                                        name="arrow-forward"
                                        className="size-4 transition-transform group-open:rotate-90"
                                    />
                                </summary>
                                <p className="mt-1 text-muted">{item.body}</p>
                            </details>
                        )}
                    </div>
                </li>
            ))}
        </ul>
    );
}

export function Questions({ items, image }: { items: Faq[]; image: string | null }) {
    const { phone } = useContacts();

    if (items.length === 0) return null;

    return (
        <section className="bg-canvas">
            <div className="wrap grid gap-x-16 gap-y-9 py-14 sm:py-20 lg:grid-cols-[1fr_1.32fr]">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Common questions</h2>
                    <p className="mt-3 max-w-sm text-muted">
                        Not answered here? Call the office and ask. No question is too small.
                    </p>
                    {phone && (
                        <div className="mt-6">
                            <ButtonLink href={phone.href}>
                                <Icon name="phone" className="size-4" />
                                {phone.text}
                            </ButtonLink>
                        </div>
                    )}
                    {image && (
                        <Photo
                            src={image}
                            alt=""
                            className="mt-6.5 aspect-4/3 max-w-85 rounded-card shadow-card"
                        />
                    )}
                </div>
                <Accordion
                    name="faq"
                    firstOpen
                    items={items.map(({ question, answer }) => ({ title: question, content: answer }))}
                />
            </div>
        </section>
    );
}

export function AdmissionBand() {
    const { school, classes } = usePage().props;
    const { phone, whatsapp, hours, address } = useContacts();
    const desk = [phone, whatsapp, hours, address].filter((contact) => contact !== null);

    return (
        <section className="surface-brand relative">
            <div aria-hidden="true" className="grid-lines absolute inset-0" />
            <div className="wrap relative py-12.5 sm:pt-18 sm:pb-10">
                <div className="grid items-center gap-x-16 gap-y-8 lg:grid-cols-2">
                    <div>
                        {school.admissions_note && (
                            <p className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-white/30 bg-white/10 px-3.5 py-1 text-xs font-bold tracking-wider uppercase">
                                <span
                                    aria-hidden="true"
                                    className="size-1.5 rounded-full bg-white ring-4 ring-white/20"
                                />
                                {school.admissions_note}
                            </p>
                        )}
                        <h2 className="text-5xl tracking-tight">
                            <span className="block font-extrabold">Apply for a place</span>
                            <span className="block font-normal text-white/90">It takes five minutes.</span>
                        </h2>
                        <p className="mt-4 max-w-lg text-white/90">
                            Fill in the form from home. The office reads every application and contacts you to
                            arrange a visit.
                        </p>
                        <div className="mt-7 flex flex-wrap gap-3">
                            <ButtonLink href="/admission" variant="inverse">
                                Apply now
                                <Icon name="arrow-forward" />
                            </ButtonLink>
                            {whatsapp && (
                                <ButtonLink href={whatsapp.href} variant="outline-inverse">
                                    <Icon name="whatsapp" className="size-4.5" />
                                    Ask on WhatsApp
                                </ButtonLink>
                            )}
                        </div>
                    </div>
                    {desk.length > 0 && (
                        <div className="rounded-card border border-white/25 bg-white/10 p-5 sm:p-7">
                            <h3 className="text-lg font-bold">Admissions desk</h3>
                            <dl className="mt-4 grid gap-5 sm:grid-cols-2">
                                {desk.map((contact) => (
                                    <ContactLine key={contact.label} contact={contact} dark />
                                ))}
                            </dl>
                        </div>
                    )}
                </div>
                {classes.length > 0 && (
                    <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-white/20 pt-6.5 sm:mt-11">
                        <h3 className="mr-1.5 text-xs font-bold tracking-wider text-white/85 uppercase max-sm:w-full">
                            Now enrolling
                        </h3>
                        <ul className="flex flex-wrap gap-2">
                            {classes.map((name) => (
                                <li
                                    key={name}
                                    className="rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-sm font-medium"
                                >
                                    {name}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </section>
    );
}

/** A line of text after a green tick. */
export function Ticked({ children }: { children: ReactNode }) {
    return (
        <li className="flex items-start gap-2.5 text-sm font-medium">
            <Icon name="check" className="mt-0.5 size-4.5 text-brand" />
            {children}
        </li>
    );
}

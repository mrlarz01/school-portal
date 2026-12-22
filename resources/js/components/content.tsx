import { usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { whatsappLink } from '../lib/enquiry';
import type { Described, Statistic, Testimonial } from '../types';
import { ButtonLink } from './button';

/** An image that becomes a plain panel with its caption if the file is missing. */
export function Photo({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
    const image = useRef<HTMLImageElement>(null);
    const [missing, setMissing] = useState(false);

    // The error can happen before React is listening on a server-made page.
    useEffect(() => {
        if (image.current?.complete && image.current.naturalWidth === 0) setMissing(true);
    }, []);

    if (missing) {
        return (
            <div
                className={`grid place-content-center rounded-card bg-brand-tint p-6 text-center ${className}`}
            >
                <p className="font-semibold text-brand-dark">{alt}</p>
            </div>
        );
    }

    return (
        <img
            ref={image}
            src={src}
            alt={alt}
            onError={() => setMissing(true)}
            className={`w-full rounded-card object-cover ${className}`}
        />
    );
}

/** The example images may only be used if their maker is named. A school's own images need no credit. */
export function ImageCredit({ images }: { images: (string | null)[] }) {
    if (!images.some((image) => image?.startsWith('/images/example/'))) return null;

    return (
        <p className="mt-3 text-sm text-muted">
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
        <dl className="grid gap-6 sm:auto-cols-fr sm:grid-flow-col">
            {items.map(({ value, label }) => (
                <div key={label} className="flex flex-col-reverse justify-end border-t-4 border-brand pt-4">
                    <dt className="text-muted">{label}</dt>
                    <dd className="text-3xl font-bold tracking-tight">{value}</dd>
                </div>
            ))}
        </dl>
    );
}

export function DescribedList({ items }: { items: Described[] }) {
    return (
        <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {items.map(({ name, description }) => (
                <li key={name} className="border-t border-line pt-4">
                    <h3 className="text-lg font-bold">{name}</h3>
                    <p className="mt-1 text-muted">{description}</p>
                </li>
            ))}
        </ul>
    );
}

export function Testimonials({ items }: { items: Testimonial[] }) {
    return (
        <ul className="grid gap-10">
            {items.map(({ quote, name, relation }) => (
                <li key={name}>
                    <figure>
                        <blockquote className="text-xl font-medium text-balance">“{quote}”</blockquote>
                        <figcaption className="mt-3 text-sm text-muted">
                            <span className="font-semibold text-ink">{name}</span>, {relation}
                        </figcaption>
                    </figure>
                </li>
            ))}
        </ul>
    );
}

export function AdmissionBand({ classes = [] }: { classes?: string[] }) {
    const { school } = usePage().props;

    return (
        <section className="bg-brand-dark text-white">
            <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-3">
                <h2 className="text-3xl font-bold tracking-tight text-balance">Apply for a place</h2>
                <div className="lg:col-span-2">
                    <p className="max-w-xl text-lg">
                        The form takes about five minutes. The office reads every application and contacts
                        you.
                    </p>
                    {classes.length > 0 && (
                        <p className="mt-4 max-w-xl">
                            <span className="font-semibold">Classes:</span> {classes.join(', ')}
                        </p>
                    )}
                    <div className="mt-8 flex flex-wrap gap-3">
                        <ButtonLink href="/admission" variant="inverse">
                            Start the form
                        </ButtonLink>
                        {school.whatsapp && (
                            <ButtonLink
                                href={whatsappLink(
                                    school.whatsapp,
                                    'Hello, I have a question about admission.',
                                )}
                                variant="outline-inverse"
                            >
                                Ask on WhatsApp
                            </ButtonLink>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}

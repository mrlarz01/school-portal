import { Head, usePage } from '@inertiajs/react';
import type {} from '../types';

/** What search engines and shared links show. */
export function PageHead({ title, description }: { title?: string; description: string }) {
    const { props, url } = usePage();
    const { school, origin } = props;
    const address = origin + (url.split(/[?#]/)[0] ?? '/');
    const fullTitle = title ? `${title} · ${school.school_name}` : school.school_name;

    return (
        <Head>
            <title>{fullTitle}</title>
            <meta head-key="description" name="description" content={description} />
            <link head-key="canonical" rel="canonical" href={address} />
            <meta head-key="og:type" property="og:type" content="website" />
            <meta head-key="og:title" property="og:title" content={fullTitle} />
            <meta head-key="og:description" property="og:description" content={description} />
            <meta head-key="og:url" property="og:url" content={address} />
        </Head>
    );
}

export function SkipLink() {
    return (
        <a
            href="#content"
            className="sr-only z-30 rounded-control bg-surface px-4 py-3 font-semibold text-ink shadow-float focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
        >
            Skip to content
        </a>
    );
}

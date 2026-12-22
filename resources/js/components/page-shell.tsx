import { Head, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import type {} from '../types';
import { Card } from './card';

type Props = { title: string; intro?: string; children: ReactNode; footer?: ReactNode };

/** One centred card under the school's name. Used by every page without a menu. */
export function PageShell({ title, intro, children, footer }: Props) {
    const { school } = usePage().props;

    return (
        <main className="mx-auto grid min-h-dvh w-full max-w-md content-center gap-8 px-4 py-10">
            <Head title={`${title} · ${school.school_name}`} />
            <Link href="/" className="justify-self-start border-l-4 border-brand pl-4">
                <span className="block text-lg font-bold">{school.school_name}</span>
                {school.tagline && <span className="text-sm text-muted">{school.tagline}</span>}
            </Link>
            <Card>
                <h1 className="text-2xl font-bold">{title}</h1>
                {intro && <p className="mt-2 text-muted">{intro}</p>}
                <div className="mt-8">{children}</div>
            </Card>
            {footer}
        </main>
    );
}

import { Head, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import type {} from '../types';
import { SchoolMark } from './school';

type Props = { title: string; intro?: string; children: ReactNode };

/** A card in two halves, the school on one side. Used by every page without a menu. */
export function PageShell({ title, intro, children }: Props) {
    const { school } = usePage().props;

    return (
        <main className="surface-brand grid min-h-dvh items-center px-4 py-8">
            <Head title={`${title} · ${school.school_name}`} />
            <div className="mx-auto grid w-full max-w-235 overflow-hidden rounded-panel shadow-float md:min-h-135 md:grid-cols-[9fr_11fr]">
                <div className="surface-brand-deep relative grid content-center overflow-hidden p-7 md:p-13">
                    <div aria-hidden="true">
                        <span className="sphere absolute -top-20 -right-12 size-56 md:-top-24 md:size-75" />
                        <span className="sphere absolute top-10 left-8 hidden size-22 md:block" />
                        <span className="sphere absolute bottom-14 -left-12 hidden size-43 md:block" />
                        <span className="sphere absolute -bottom-18 left-21 hidden size-52 md:block" />
                    </div>
                    <Link href="/" className="relative grid justify-items-start gap-4">
                        <SchoolMark className="size-11.5" />
                        <span>
                            <span className="block text-4xl font-extrabold tracking-tight">
                                {school.school_name}
                            </span>
                            {school.tagline && (
                                <span className="mt-2 block text-sm font-bold tracking-widest uppercase">
                                    {school.tagline}
                                </span>
                            )}
                        </span>
                    </Link>
                </div>
                <div className="grid content-center bg-surface p-7 text-ink md:p-14 [&_:focus-visible]:outline-brand">
                    <div>
                        <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
                        {intro && <p className="mt-2 text-sm text-muted">{intro}</p>}
                        <div className="mt-7">{children}</div>
                    </div>
                </div>
            </div>
        </main>
    );
}

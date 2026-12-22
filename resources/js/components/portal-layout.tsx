import { Head, Link, useForm, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import type {} from '../types';
import { Button } from './button';
import { SkipLink } from './page-head';
import { SchoolMark } from './school';

/** The frame around signed-in pages. One screen exists, so there is no menu yet. */
export function PortalLayout({ title, children }: { title: string; children: ReactNode }) {
    const { school, user } = usePage().props;
    const signOut = useForm({});

    return (
        <div className="min-h-dvh bg-canvas">
            <Head title={`${title} · ${school.school_name}`} />
            <SkipLink />
            <header className="border-b border-line bg-surface">
                <div className="wrap flex min-h-17 items-center justify-between gap-4 py-2">
                    <Link href="/app" className="flex min-w-0 items-center gap-3">
                        <SchoolMark />
                        <span className="min-w-0">
                            <span className="block truncate font-bold">{school.school_name}</span>
                            <span className="block text-xs text-muted">Admissions</span>
                        </span>
                    </Link>
                    <div className="flex items-center gap-4">
                        <p className="hidden text-sm text-muted sm:block">
                            <span className="sr-only">Signed in as </span>
                            {user?.name}
                        </p>
                        <Button
                            variant="small"
                            busy={signOut.processing}
                            onClick={() => signOut.post('/logout')}
                        >
                            Sign out
                        </Button>
                    </div>
                </div>
            </header>
            <main id="content" className="wrap py-7 lg:py-10">
                {children}
            </main>
        </div>
    );
}

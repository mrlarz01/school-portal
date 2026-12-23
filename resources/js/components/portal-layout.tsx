import { Head, Link, useForm, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import type { Permission } from '../types';
import { Button } from './button';
import { SkipLink } from './page-head';
import { SchoolMark } from './school';

/** The server checks the same names on every request. This only decides what to show. */
const menu: { href: string; label: string; needs: Permission }[] = [
    { href: '/app/admissions', label: 'Applications', needs: 'admissions.view' },
    { href: '/app/students', label: 'Students', needs: 'students.view' },
    { href: '/app/staff', label: 'Staff', needs: 'staff.manage' },
];

/** The frame around signed-in pages. */
export function PortalLayout({ title, children }: { title: string; children: ReactNode }) {
    const { props, url } = usePage();
    const { school, user } = props;
    const signOut = useForm({});
    const entries = menu.filter(({ needs }) => user?.permissions.includes(needs));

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
                            <span className="block text-xs text-muted">Portal</span>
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
                {entries.length > 1 && (
                    <nav aria-label="Portal" className="wrap">
                        <ul className="-mx-3 flex gap-1">
                            {entries.map(({ href, label }) => (
                                <li key={href}>
                                    <Link
                                        href={href}
                                        aria-current={url.startsWith(href) ? 'true' : undefined}
                                        className="flex min-h-11 items-center border-b-2 border-transparent px-3 text-sm font-semibold text-muted hover:text-ink aria-[current]:border-brand aria-[current]:text-ink"
                                    >
                                        {label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                )}
            </header>
            <main id="content" className="wrap py-7 lg:py-10">
                {children}
            </main>
        </div>
    );
}

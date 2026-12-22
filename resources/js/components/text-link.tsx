import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
    return (
        <Link
            href={href}
            className="inline-block py-1 font-semibold text-brand-dark underline underline-offset-4"
        >
            {children}
        </Link>
    );
}

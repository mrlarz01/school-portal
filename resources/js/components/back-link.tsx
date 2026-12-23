import { Link } from '@inertiajs/react';
import { Icon } from './icon';

/** Back to the list that a page belongs to. */
export function BackLink({ href, children }: { href: string; children: string }) {
    return (
        <Link
            href={href}
            className="inline-flex items-center gap-2 py-1 text-sm font-semibold text-brand-dark hover:underline"
        >
            <Icon name="arrow-back" className="size-4.5" />
            {children}
        </Link>
    );
}

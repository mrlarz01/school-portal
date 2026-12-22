import { Link } from '@inertiajs/react';
import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: keyof typeof variants;
    /** Work is in progress. The button keeps focus but ignores presses. */
    busy?: boolean;
};

const base =
    'inline-flex min-h-12 items-center justify-center gap-2 rounded-control px-5 font-semibold transition-colors';

const variants = {
    primary: 'bg-brand text-white hover:bg-brand-dark',
    secondary: 'border border-control bg-surface text-ink hover:bg-canvas',
    /* For dark brand backgrounds. */
    inverse: 'bg-white text-brand-dark hover:bg-brand-tint focus-visible:outline-white',
    'outline-inverse': 'border border-white text-white hover:bg-brand focus-visible:outline-white',
};

export function Button({
    variant = 'primary',
    busy = false,
    className = '',
    onClick,
    children,
    ...rest
}: Props) {
    function handleClick(event: MouseEvent<HTMLButtonElement>) {
        if (busy) {
            event.preventDefault();
            return;
        }
        onClick?.(event);
    }

    return (
        <button
            type="button"
            {...rest}
            onClick={handleClick}
            aria-busy={busy || undefined}
            aria-disabled={busy || undefined}
            className={`${base} disabled:opacity-60 aria-disabled:cursor-progress aria-disabled:opacity-70 ${variants[variant]} ${className}`}
        >
            {children}
        </button>
    );
}

type LinkProps = { href: string; variant?: keyof typeof variants; children: ReactNode };

/** A link that looks like a button. It goes somewhere; a button does something. */
export function ButtonLink({ href, variant = 'primary', children }: LinkProps) {
    const className = `${base} ${variants[variant]}`;

    return href.startsWith('/') ? (
        <Link href={href} className={className}>
            {children}
        </Link>
    ) : (
        <a href={href} className={className}>
            {children}
        </a>
    );
}

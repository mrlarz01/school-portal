import { Link } from '@inertiajs/react';
import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: keyof typeof variants;
    /** Work is in progress. The button keeps focus but ignores presses. */
    busy?: boolean;
};

const base = 'inline-flex items-center justify-center gap-2.5 text-sm font-semibold transition-colors';

const variants = {
    /* Pills, for public pages. */
    primary: 'min-h-12 rounded-full bg-brand px-6.5 text-white shadow-brand hover:bg-brand-dark',
    secondary: 'min-h-12 rounded-full border border-control bg-surface px-6.5 text-ink hover:bg-canvas',
    small: 'min-h-10 rounded-full border border-control bg-surface px-4.5 text-ink hover:bg-canvas',
    /* For dark brand backgrounds. */
    inverse: 'min-h-12 rounded-full bg-white px-7 font-bold text-brand-dark shadow-float hover:bg-brand-tint',
    'outline-inverse':
        'min-h-12 rounded-full border border-white/30 bg-white/10 px-6.5 text-white hover:bg-white/5',
    /* Softly squared, for forms. */
    submit: 'min-h-13 rounded-control bg-linear-135 from-brand to-brand-dark px-8 font-bold text-white shadow-brand hover:from-brand-dark',
    soft: 'min-h-13 rounded-control bg-field px-7 font-bold text-ink hover:bg-control',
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

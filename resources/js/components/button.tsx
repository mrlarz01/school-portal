import type { ButtonHTMLAttributes, MouseEvent } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary';
    /** Work is in progress. The button keeps focus but ignores presses. */
    busy?: boolean;
};

const variants = {
    primary: 'bg-brand text-white hover:bg-brand-dark',
    secondary: 'border border-control bg-surface text-ink hover:bg-canvas',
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
            className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-control px-5 font-semibold transition-colors disabled:opacity-60 aria-disabled:cursor-progress aria-disabled:opacity-70 ${variants[variant]} ${className}`}
        >
            {children}
        </button>
    );
}

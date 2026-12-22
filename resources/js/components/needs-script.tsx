import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useReady } from '@/lib/use-ready';

/**
 * Wraps the fields and buttons of a form on a page that arrives as HTML. They stay
 * locked until the page can react: an answer typed earlier would be erased.
 */
export function NeedsScript({ children }: { children: ReactNode }) {
    const { contact_phone } = usePage().props.school;

    return (
        <fieldset disabled={!useReady()} className="grid min-w-0 gap-6">
            <noscript>
                <p className="font-semibold">
                    This form needs JavaScript. {contact_phone && `You can also call us: ${contact_phone}.`}
                </p>
            </noscript>
            {children}
        </fieldset>
    );
}

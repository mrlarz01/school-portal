import { usePage } from '@inertiajs/react';

/** Shown inside a form to visitors whose browser runs no JavaScript. */
export function NeedsScript() {
    const { contact_phone } = usePage().props.school;

    return (
        <noscript>
            <p className="font-semibold">
                This form needs JavaScript. {contact_phone && `You can also call us: ${contact_phone}.`}
            </p>
        </noscript>
    );
}

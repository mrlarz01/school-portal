import type { ReactNode } from 'react';

const tones = {
    success: 'border-success bg-success-tint text-success',
    danger: 'border-danger bg-danger-tint text-danger',
};

/** A message about the whole page or form. Errors interrupt; the rest wait. */
export function Notice({ tone, children }: { tone: keyof typeof tones; children: ReactNode }) {
    return (
        <p
            role={tone === 'danger' ? 'alert' : 'status'}
            className={`rounded-control border px-4 py-3 text-sm font-medium ${tones[tone]}`}
        >
            {children}
        </p>
    );
}

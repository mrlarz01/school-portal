import type { ReactNode } from 'react';

/** A titled white box on a signed-in page. */
export function Panel({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="rounded-card border border-line bg-surface p-5 shadow-card sm:p-7">
            <h2 className="text-lg font-bold">{title}</h2>
            <div className="mt-4">{children}</div>
        </section>
    );
}

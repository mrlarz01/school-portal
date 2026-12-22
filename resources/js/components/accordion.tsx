import type { ReactNode } from 'react';
import { Icon } from './icon';

type Props = {
    /** Items that share a name close each other. The browser does this. */
    name: string;
    /** Start with the first item open. */
    firstOpen?: boolean;
    items: { title: string; content: ReactNode }[];
};

export function Accordion({ name, firstOpen = false, items }: Props) {
    return (
        <div className="grid content-start gap-2.5">
            {items.map((item, index) => (
                <details
                    key={item.title}
                    name={name}
                    open={firstOpen && index === 0}
                    className="group rounded-card border border-line bg-surface open:border-control open:shadow-card"
                >
                    <summary className="flex min-h-16 list-none items-center justify-between gap-4 rounded-card px-5 py-3 font-semibold [&::-webkit-details-marker]:hidden">
                        {item.title}
                        <span className="grid size-7 shrink-0 place-content-center rounded-full bg-brand-tint text-brand-dark transition-transform group-open:rotate-180 group-open:bg-brand group-open:text-white">
                            <Icon name="chevron-down" className="size-4.5" />
                        </span>
                    </summary>
                    <div className="px-5 pb-5 text-muted">{item.content}</div>
                </details>
            ))}
        </div>
    );
}

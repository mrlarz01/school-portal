import type { ReactNode } from 'react';

type Props = {
    /** Items that share a name close each other. The browser does this. */
    name: string;
    /** Start with the first item open. */
    firstOpen?: boolean;
    items: { title: string; content: ReactNode }[];
};

export function Accordion({ name, firstOpen = false, items }: Props) {
    return (
        <div className="divide-y divide-line border-y border-line">
            {items.map((item, index) => (
                <details key={item.title} name={name} open={firstOpen && index === 0} className="group">
                    <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-3 font-semibold [&::-webkit-details-marker]:hidden">
                        {item.title}
                        <span
                            aria-hidden="true"
                            className="text-lg text-muted transition-transform group-open:rotate-45"
                        >
                            +
                        </span>
                    </summary>
                    <div className="pb-5 text-muted">{item.content}</div>
                </details>
            ))}
        </div>
    );
}

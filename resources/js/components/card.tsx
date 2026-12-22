import type { ReactNode } from 'react';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
    return (
        <div
            className={`rounded-panel border border-line bg-surface p-5 shadow-card sm:p-8 lg:p-10 ${className}`}
        >
            {children}
        </div>
    );
}

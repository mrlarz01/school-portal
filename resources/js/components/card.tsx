import type { ReactNode } from 'react';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
    return <div className={`rounded-card bg-surface p-6 shadow-card sm:p-10 ${className}`}>{children}</div>;
}

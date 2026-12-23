import { ButtonLink } from './button';

export type Pages = { current: number; last: number; previous: string | null; next: string | null };

/** Moves through a long list. Shows nothing when everything fits on one page. */
export function Pager({ pages, previous, next }: { pages: Pages; previous: string; next: string }) {
    if (pages.last <= 1) return null;

    return (
        <nav aria-label="Pages" className="mt-5 flex items-center justify-between gap-4">
            <div className="min-w-24">
                {pages.previous && (
                    <ButtonLink variant="small" href={pages.previous}>
                        {previous}
                    </ButtonLink>
                )}
            </div>
            <p className="text-sm text-muted">
                Page {pages.current} of {pages.last}
            </p>
            <div className="min-w-24 text-right">
                {pages.next && (
                    <ButtonLink variant="small" href={pages.next}>
                        {next}
                    </ButtonLink>
                )}
            </div>
        </nav>
    );
}

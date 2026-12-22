import { Link, router } from '@inertiajs/react';
import { ButtonLink } from '@/components/button';
import { SelectField } from '@/components/field';
import { PortalLayout } from '@/components/portal-layout';
import { StatusBadge, statusNames, type ApplicationStatus } from '@/components/status-badge';
import { localDate } from '@/lib/dates';

type Filter = ApplicationStatus | 'all';

type Props = {
    applications: {
        reference: string;
        student: string;
        class: string;
        branch: string;
        status: ApplicationStatus;
        applied_at: string;
    }[];
    pages: { current: number; last: number; previous: string | null; next: string | null };
    counts: Record<Filter, number>;
    filter: { status: Filter; branch: number | null };
    branches: { id: number; name: string }[];
};

const filters: Filter[] = ['pending', 'accepted', 'declined', 'all'];

function listPath(status: Filter, branch: number | string | null): string {
    const query = new URLSearchParams();
    if (status !== 'pending') query.set('status', status);
    if (branch) query.set('branch', String(branch));

    return `/app/admissions${query.size ? `?${query}` : ''}`;
}

function emptyText({ filter, branches }: Pick<Props, 'filter' | 'branches'>): string {
    if (branches.length === 0)
        return 'Your account has no branch yet. Ask whoever manages accounts to add one.';
    if (filter.status === 'pending')
        return 'Nothing is waiting. New applications appear here as families send them.';
    if (filter.status === 'all') return 'No one has applied yet.';

    return `No ${filter.status} applications.`;
}

export default function Applications({ applications, pages, counts, filter, branches }: Props) {
    const manyBranches = branches.length > 1;

    return (
        <PortalLayout title="Applications">
            <div className="flex flex-wrap items-end justify-between gap-5">
                <div>
                    <h1 className="text-2xl font-extrabold tracking-tight">Applications</h1>
                    <p className="mt-1 text-sm text-muted">Requests for a place, newest first.</p>
                </div>
                {manyBranches && (
                    <div className="w-full sm:w-64">
                        <SelectField
                            label="Branch"
                            name="branch"
                            prompt="All branches"
                            options={branches.map(({ id, name }) => ({ value: String(id), label: name }))}
                            value={filter.branch ?? ''}
                            onChange={(event) => router.get(listPath(filter.status, event.target.value))}
                        />
                    </div>
                )}
            </div>

            <nav aria-label="Filter by status" className="mt-6">
                <ul className="flex flex-wrap gap-2">
                    {filters.map((status) => (
                        <li key={status}>
                            <Link
                                href={listPath(status, filter.branch)}
                                aria-current={status === filter.status ? 'page' : undefined}
                                className="flex min-h-10 items-center gap-2 rounded-full border border-control bg-surface px-4 text-sm font-semibold hover:bg-field aria-[current]:border-brand aria-[current]:bg-brand aria-[current]:text-white"
                            >
                                {status === 'all' ? 'All' : statusNames[status]}
                                <span className="tabular-nums">{counts[status]}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>

            <div className="mt-5 overflow-hidden rounded-card border border-line bg-surface shadow-card">
                {applications.length === 0 ? (
                    <p className="px-5 py-14 text-center text-muted">{emptyText({ filter, branches })}</p>
                ) : (
                    <table className="w-full text-left text-sm">
                        <caption className="sr-only">Applications, newest first</caption>
                        <thead className="border-b border-line text-xs text-muted">
                            <tr className="[&>th]:px-5 [&>th]:py-3.5 [&>th]:font-semibold">
                                <th scope="col">Student</th>
                                <th scope="col" className="hidden md:table-cell">
                                    Class
                                </th>
                                {manyBranches && (
                                    <th scope="col" className="hidden md:table-cell">
                                        Branch
                                    </th>
                                )}
                                <th scope="col" className="hidden md:table-cell">
                                    Applied
                                </th>
                                <th scope="col">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                            {applications.map((application) => (
                                <tr
                                    key={application.reference}
                                    className="relative hover:bg-canvas [&>td]:px-5 [&>td]:py-3.5"
                                >
                                    <td className="w-full wrap-anywhere md:w-auto">
                                        {/* The link covers the whole row. */}
                                        <Link
                                            href={`/app/admissions/${application.reference}`}
                                            className="text-base font-semibold after:absolute after:inset-0 hover:underline"
                                        >
                                            {application.student}
                                        </Link>
                                        <span className="block text-xs text-muted">
                                            {application.reference}
                                        </span>
                                        <span className="mt-1 block text-xs text-muted md:hidden">
                                            {application.class}
                                            {manyBranches && `, ${application.branch}`}
                                            <br />
                                            {localDate(application.applied_at)}
                                        </span>
                                    </td>
                                    <td className="hidden md:table-cell">{application.class}</td>
                                    {manyBranches && (
                                        <td className="hidden md:table-cell">{application.branch}</td>
                                    )}
                                    <td className="hidden whitespace-nowrap md:table-cell">
                                        {localDate(application.applied_at)}
                                    </td>
                                    <td>
                                        <StatusBadge status={application.status} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {pages.last > 1 && (
                <nav aria-label="Pages" className="mt-5 flex items-center justify-between gap-4">
                    <div className="min-w-24">
                        {pages.previous && (
                            <ButtonLink variant="small" href={pages.previous}>
                                Newer
                            </ButtonLink>
                        )}
                    </div>
                    <p className="text-sm text-muted">
                        Page {pages.current} of {pages.last}
                    </p>
                    <div className="min-w-24 text-right">
                        {pages.next && (
                            <ButtonLink variant="small" href={pages.next}>
                                Older
                            </ButtonLink>
                        )}
                    </div>
                </nav>
            )}
        </PortalLayout>
    );
}

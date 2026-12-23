import { Link, router } from '@inertiajs/react';
import { SelectField } from '@/components/field';
import { Pager, type Pages } from '@/components/pager';
import { PortalLayout } from '@/components/portal-layout';

type Filter = { branch: number | string | null; class: string | null };

type Props = {
    students: { number: string; name: string; class: string; branch: string }[];
    total: number;
    pages: Pages;
    filter: Filter;
    branches: { id: number; name: string }[];
    classes: string[];
};

function listPath(filter: Filter): string {
    const query = new URLSearchParams();
    if (filter.branch) query.set('branch', String(filter.branch));
    if (filter.class) query.set('class', filter.class);

    return `/app/students${query.size ? `?${query}` : ''}`;
}

function emptyText({ filter, branches }: Pick<Props, 'filter' | 'branches'>): string {
    if (branches.length === 0)
        return 'Your account has no branch yet. Ask whoever manages accounts to add one.';
    if (filter.branch || filter.class) return 'No students here yet.';

    return 'No students yet. Open an accepted application to create the first record.';
}

export default function Students({ students, total, pages, filter, branches, classes }: Props) {
    const manyBranches = branches.length > 1;

    return (
        <PortalLayout title="Students">
            <div className="flex flex-wrap items-end justify-between gap-5">
                <div>
                    <h1 className="text-2xl font-extrabold tracking-tight">Students</h1>
                    <p className="mt-1 text-sm text-muted">
                        {total === 1 ? '1 student' : `${total} students`}, by name.
                    </p>
                </div>
                {classes.length > 0 && (
                    <div
                        className={`grid w-full gap-4 ${manyBranches ? 'sm:w-lg sm:grid-cols-2' : 'sm:w-64'}`}
                    >
                        {manyBranches && (
                            <SelectField
                                label="Branch"
                                name="branch"
                                prompt="All branches"
                                options={branches.map(({ id, name }) => ({ value: String(id), label: name }))}
                                value={filter.branch ?? ''}
                                onChange={(event) =>
                                    router.get(listPath({ ...filter, branch: event.target.value }))
                                }
                            />
                        )}
                        <SelectField
                            label="Class"
                            name="class"
                            prompt="All classes"
                            options={classes.map((name) => ({ value: name, label: name }))}
                            value={filter.class ?? ''}
                            onChange={(event) =>
                                router.get(listPath({ ...filter, class: event.target.value }))
                            }
                        />
                    </div>
                )}
            </div>

            <div className="mt-6 overflow-hidden rounded-card border border-line bg-surface shadow-card">
                {students.length === 0 ? (
                    <p className="px-5 py-14 text-center text-muted">{emptyText({ filter, branches })}</p>
                ) : (
                    <table className="w-full text-left text-sm">
                        <caption className="sr-only">Students, by name</caption>
                        <thead className="border-b border-line text-xs text-muted">
                            <tr className="[&>th]:px-5 [&>th]:py-3.5 [&>th]:font-semibold">
                                <th scope="col">Student</th>
                                <th scope="col">Class</th>
                                {manyBranches && (
                                    <th scope="col" className="hidden md:table-cell">
                                        Branch
                                    </th>
                                )}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                            {students.map((student) => (
                                <tr
                                    key={student.number}
                                    className="relative hover:bg-canvas [&>td]:px-5 [&>td]:py-3.5"
                                >
                                    <td className="wrap-anywhere">
                                        {/* The link covers the whole row. */}
                                        <Link
                                            href={`/app/students/${student.number}`}
                                            className="text-base font-semibold after:absolute after:inset-0 hover:underline"
                                        >
                                            {student.name}
                                        </Link>
                                        <span className="block text-xs text-muted">{student.number}</span>
                                        {manyBranches && (
                                            <span className="mt-1 block text-xs text-muted md:hidden">
                                                {student.branch}
                                            </span>
                                        )}
                                    </td>
                                    <td>{student.class}</td>
                                    {manyBranches && (
                                        <td className="hidden md:table-cell">{student.branch}</td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            <Pager pages={pages} previous="Previous" next="Next" />
        </PortalLayout>
    );
}

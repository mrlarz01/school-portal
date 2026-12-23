import { Link } from '@inertiajs/react';
import { ButtonLink } from '@/components/button';
import { Pager, type Pages } from '@/components/pager';
import { PortalLayout } from '@/components/portal-layout';
import { permissionNames } from '@/components/staff-access';
import type { Permission } from '@/types';

type Props = {
    people: {
        id: number;
        name: string;
        email: string;
        permissions: Permission[];
        branches: string[];
        is_you: boolean;
    }[];
    pages: Pages;
};

function accessText(permissions: Permission[]): string {
    if (permissions.length === 0) return 'No access';

    // Deciding includes seeing, so naming both would say the same thing twice.
    return permissions
        .filter((name) => name !== 'admissions.view' || !permissions.includes('admissions.decide'))
        .map((name) => permissionNames[name].label)
        .join(', ');
}

export default function Staff({ people, pages }: Props) {
    return (
        <PortalLayout title="Staff">
            <div className="flex flex-wrap items-end justify-between gap-5">
                <div>
                    <h1 className="text-2xl font-extrabold tracking-tight">Staff</h1>
                    <p className="mt-1 text-sm text-muted">People with an account in your branches.</p>
                </div>
                <ButtonLink href="/app/staff/new">Add a person</ButtonLink>
            </div>

            <div className="mt-6 overflow-hidden rounded-card border border-line bg-surface shadow-card">
                <table className="w-full text-left text-sm">
                    <caption className="sr-only">Staff, by name</caption>
                    <thead className="border-b border-line text-xs text-muted">
                        <tr className="[&>th]:px-5 [&>th]:py-3.5 [&>th]:font-semibold">
                            <th scope="col">Name</th>
                            <th scope="col" className="hidden md:table-cell">
                                Can do
                            </th>
                            <th scope="col" className="hidden md:table-cell">
                                Branches
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                        {people.map((person) => (
                            <tr
                                key={person.id}
                                className="relative hover:bg-canvas [&>td]:px-5 [&>td]:py-3.5"
                            >
                                <td className="wrap-anywhere">
                                    {/* The link covers the whole row. */}
                                    <Link
                                        href={`/app/staff/${person.id}`}
                                        className="text-base font-semibold after:absolute after:inset-0 hover:underline"
                                    >
                                        {person.name}
                                    </Link>
                                    {person.is_you && <span className="text-muted"> (you)</span>}
                                    <span className="block text-xs text-muted">{person.email}</span>
                                    <span className="mt-1 block text-xs text-muted md:hidden">
                                        {accessText(person.permissions)}
                                        <br />
                                        {person.branches.join(', ')}
                                    </span>
                                </td>
                                <td className="hidden md:table-cell">{accessText(person.permissions)}</td>
                                <td className="hidden md:table-cell">{person.branches.join(', ')}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Pager pages={pages} previous="Previous" next="Next" />
        </PortalLayout>
    );
}

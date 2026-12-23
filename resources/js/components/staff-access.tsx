import { CheckboxGroup } from './field';
import type { Permission } from '../types';

/** What the signed-in person may hand out: only what they have themselves. */
export type Choices = { permissions: Permission[]; branches: { id: number; name: string }[] };

export type Access = { permissions: Permission[]; branches: number[] };

export const permissionNames: Record<Permission, { label: string; hint?: string }> = {
    'admissions.view': { label: 'See applications' },
    'admissions.decide': {
        label: 'Accept or decline applications',
        hint: 'They can then see applications too.',
    },
    'students.view': { label: 'See students' },
    'students.edit': {
        label: 'Create student records',
        hint: 'From accepted applications. They can then see applications and students too.',
    },
    'staff.manage': {
        label: 'Manage staff',
        hint: 'Add people, change their access and make password links, up to what they have themselves.',
    },
};

/** The server adds these by itself, so naming both would say the same thing twice. */
const included: Partial<Record<Permission, Permission[]>> = {
    'admissions.decide': ['admissions.view'],
    'students.edit': ['admissions.view', 'students.view'],
};

export function accessText(permissions: Permission[]): string {
    if (permissions.length === 0) return 'No access';
    const implied = permissions.flatMap((name) => included[name] ?? []);

    return permissions
        .filter((name) => !implied.includes(name))
        .map((name) => permissionNames[name].label)
        .join(', ');
}

/** Laravel names an error after the box it is about, such as "permissions.0". */
function firstError(errors: Partial<Record<string, string>>, field: keyof Access): string | undefined {
    return Object.entries(errors).find(([name]) => name === field || name.startsWith(`${field}.`))?.[1];
}

export function AccessFields({
    choices,
    value,
    errors,
    onChange,
}: {
    choices: Choices;
    value: Access;
    errors: Partial<Record<string, string>>;
    onChange: (change: Partial<Access>) => void;
}) {
    return (
        <div className="grid gap-6">
            <CheckboxGroup
                label="What they can do"
                options={choices.permissions.map((name) => ({ value: name, ...permissionNames[name] }))}
                value={value.permissions}
                onChange={(permissions) => onChange({ permissions })}
                error={firstError(errors, 'permissions')}
            />
            <CheckboxGroup
                label="Branches"
                hint="They see nothing from any other branch."
                options={choices.branches.map(({ id, name }) => ({ value: id, label: name }))}
                value={value.branches}
                onChange={(branches) => onChange({ branches })}
                error={firstError(errors, 'branches')}
            />
        </div>
    );
}

import type { ReactNode } from 'react';
import { calendarDate } from '@/lib/dates';
import { telLink } from '@/lib/enquiry';
import { Panel } from './panel';

export type Child = {
    date_of_birth: string;
    gender: 'male' | 'female';
    phone: string | null;
    email: string | null;
    identity: string | null;
    birth_record: string | null;
    address: string;
    recent_school: string | null;
};

export type Guardian = {
    guardian_name: string;
    guardian_email: string;
    guardian_phone: string;
    guardian_identity: string | null;
};

/** What the school's country calls these numbers. */
export type IdentityLabels = { identity: string; birth_record: string };

export function Fact({ label, wide, children }: { label: string; wide?: boolean; children: ReactNode }) {
    return (
        <div className={wide ? 'sm:col-span-2' : ''}>
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="mt-0.5 font-semibold wrap-anywhere">
                {children || <span className="font-normal text-muted">Not given</span>}
            </dd>
        </div>
    );
}

export function Facts({ title, children }: { title: string; children: ReactNode }) {
    return (
        <Panel title={title}>
            <dl className="grid gap-5 sm:grid-cols-2">{children}</dl>
        </Panel>
    );
}

const contactLink = 'text-brand-dark underline underline-offset-4';

// Functions, not components: an empty answer must reach Fact as empty.
function phoneLink(number: string | null) {
    return (
        number && (
            <a href={telLink(number)} className={contactLink}>
                {number}
            </a>
        )
    );
}

function emailLink(address: string | null) {
    return (
        address && (
            <a href={`mailto:${address}`} className={contactLink}>
                {address}
            </a>
        )
    );
}

/** A child and their guardian, the same on an application and on a student record. */
export function ChildDetails({
    place,
    child,
    guardian,
    labels,
}: {
    place: { branch: string; class: string };
    child: Child;
    guardian: Guardian;
    labels: IdentityLabels;
}) {
    return (
        <div className="grid gap-5 lg:gap-6">
            <Facts title="Place">
                <Fact label="Branch">{place.branch}</Fact>
                <Fact label="Class">{place.class}</Fact>
            </Facts>
            <Facts title="Student">
                <Fact label="Date of birth">{calendarDate(child.date_of_birth)}</Fact>
                <Fact label="Gender">{child.gender === 'male' ? 'Male' : 'Female'}</Fact>
                <Fact label="Phone">{phoneLink(child.phone)}</Fact>
                <Fact label="Email">{emailLink(child.email)}</Fact>
                <Fact label={labels.identity}>{child.identity}</Fact>
                <Fact label={labels.birth_record}>{child.birth_record}</Fact>
                <Fact label="Home address" wide>
                    {child.address}
                </Fact>
                <Fact label="Most recent school" wide>
                    {child.recent_school}
                </Fact>
            </Facts>
            <Facts title="Guardian">
                <Fact label="Name">{guardian.guardian_name}</Fact>
                <Fact label="Phone">{phoneLink(guardian.guardian_phone)}</Fact>
                <Fact label="Email">{emailLink(guardian.guardian_email)}</Fact>
                <Fact label={labels.identity}>{guardian.guardian_identity}</Fact>
            </Facts>
        </div>
    );
}

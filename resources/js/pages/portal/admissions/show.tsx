import { Link, router, usePage } from '@inertiajs/react';
import { useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Notice } from '@/components/notice';
import { PortalLayout } from '@/components/portal-layout';
import { StatusBadge, statusNames, type ApplicationStatus } from '@/components/status-badge';
import { calendarDate, localDate, localDateTime } from '@/lib/dates';
import { telLink } from '@/lib/enquiry';

type Props = {
    application: {
        reference: string;
        status: ApplicationStatus;
        applied_at: string;
        branch: string;
        class: string;
        student_name: string;
        student_email: string | null;
        student_phone: string | null;
        date_of_birth: string;
        gender: 'male' | 'female';
        student_identity: string | null;
        birth_record: string | null;
        recent_school: string | null;
        address: string;
        guardian_name: string;
        guardian_email: string;
        guardian_phone: string;
        guardian_identity: string | null;
    };
    history: { id: number; status: ApplicationStatus; by: string; at: string }[];
    labels: { identity: string; birth_record: string };
    can_decide: boolean;
};

/** What each press does, in the order the buttons stand. */
const choices: Record<ApplicationStatus, { status: ApplicationStatus; label: string }[]> = {
    pending: [
        { status: 'accepted', label: 'Accept' },
        { status: 'declined', label: 'Decline' },
    ],
    accepted: [
        { status: 'pending', label: 'Back to pending' },
        { status: 'declined', label: 'Decline' },
    ],
    declined: [
        { status: 'pending', label: 'Back to pending' },
        { status: 'accepted', label: 'Accept' },
    ],
};

function Panel({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="rounded-card border border-line bg-surface p-5 shadow-card sm:p-7">
            <h2 className="text-lg font-bold">{title}</h2>
            <div className="mt-4">{children}</div>
        </section>
    );
}

function Fact({ label, wide, children }: { label: string; wide?: boolean; children: ReactNode }) {
    return (
        <div className={wide ? 'sm:col-span-2' : ''}>
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="mt-0.5 font-semibold wrap-anywhere">
                {children || <span className="font-normal text-muted">Not given</span>}
            </dd>
        </div>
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

function Decision({ reference, status }: { reference: string; status: ApplicationStatus }) {
    const page = usePage();
    const message = useRef<HTMLDivElement>(null);
    const [sending, setSending] = useState<ApplicationStatus | null>(null);

    function decide(next: ApplicationStatus) {
        router.post(
            `/app/admissions/${reference}/decision`,
            { status: next, from: status },
            {
                preserveScroll: true,
                onStart: () => setSending(next),
                onFinish: () => {
                    setSending(null);
                    // The pressed button is gone or changed, so keyboard users continue from the answer.
                    message.current?.focus();
                },
            },
        );
    }

    return (
        <Panel title="Decision">
            <div ref={message} tabIndex={-1} className="outline-none">
                {page.props.errors.status && (
                    <div className="mb-4">
                        <Notice tone="danger">{page.props.errors.status}</Notice>
                    </div>
                )}
                {page.props.status && !page.props.errors.status && (
                    <div className="mb-4">
                        <Notice tone="success">{page.props.status}</Notice>
                    </div>
                )}
            </div>
            <div className="flex flex-wrap gap-3">
                {choices[status].map((choice, index) => (
                    <Button
                        key={choice.status}
                        variant={status === 'pending' && index === 0 ? 'primary' : 'secondary'}
                        busy={sending !== null}
                        onClick={() => decide(choice.status)}
                    >
                        {choice.label}
                    </Button>
                ))}
            </div>
            <p className="mt-4 text-sm text-muted">
                This only records the decision. It sends no message and creates no account. You can change it
                later.
            </p>
        </Panel>
    );
}

export default function Application({ application, history, labels, can_decide }: Props) {
    return (
        <PortalLayout title={`Application ${application.reference}`}>
            <Link
                href="/app/admissions"
                className="inline-flex items-center gap-2 py-1 text-sm font-semibold text-brand-dark hover:underline"
            >
                <Icon name="arrow-back" className="size-4.5" />
                Applications
            </Link>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                <h1 className="text-2xl font-extrabold tracking-tight wrap-anywhere">
                    {application.student_name}
                </h1>
                <StatusBadge status={application.status} />
            </div>
            <p className="mt-1 text-sm text-muted">
                {application.reference}, applied {localDate(application.applied_at)}
            </p>

            <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-6">
                <div className="grid gap-5 lg:gap-6">
                    <Panel title="Place">
                        <dl className="grid gap-5 sm:grid-cols-2">
                            <Fact label="Branch">{application.branch}</Fact>
                            <Fact label="Class">{application.class}</Fact>
                        </dl>
                    </Panel>
                    <Panel title="Student">
                        <dl className="grid gap-5 sm:grid-cols-2">
                            <Fact label="Date of birth">{calendarDate(application.date_of_birth)}</Fact>
                            <Fact label="Gender">{application.gender === 'male' ? 'Male' : 'Female'}</Fact>
                            <Fact label="Phone">{phoneLink(application.student_phone)}</Fact>
                            <Fact label="Email">{emailLink(application.student_email)}</Fact>
                            <Fact label={labels.identity}>{application.student_identity}</Fact>
                            <Fact label={labels.birth_record}>{application.birth_record}</Fact>
                            <Fact label="Home address" wide>
                                {application.address}
                            </Fact>
                            <Fact label="Most recent school" wide>
                                {application.recent_school}
                            </Fact>
                        </dl>
                    </Panel>
                    <Panel title="Guardian">
                        <dl className="grid gap-5 sm:grid-cols-2">
                            <Fact label="Name">{application.guardian_name}</Fact>
                            <Fact label="Phone">{phoneLink(application.guardian_phone)}</Fact>
                            <Fact label="Email">{emailLink(application.guardian_email)}</Fact>
                            <Fact label={labels.identity}>{application.guardian_identity}</Fact>
                        </dl>
                    </Panel>
                </div>

                <div className="grid gap-5 lg:gap-6">
                    {can_decide && <Decision reference={application.reference} status={application.status} />}
                    <Panel title="History">
                        <ol className="grid gap-4 text-sm">
                            {history.map((entry) => (
                                <li key={entry.id}>
                                    <p className="font-semibold">
                                        {statusNames[entry.status]} by {entry.by}
                                    </p>
                                    <p className="text-xs text-muted">{localDateTime(entry.at)}</p>
                                </li>
                            ))}
                            <li>
                                <p className="font-semibold">Application received</p>
                                <p className="text-xs text-muted">{localDateTime(application.applied_at)}</p>
                            </li>
                        </ol>
                    </Panel>
                </div>
            </div>
        </PortalLayout>
    );
}

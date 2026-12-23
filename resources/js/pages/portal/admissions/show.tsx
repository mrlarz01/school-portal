import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { BackLink } from '@/components/back-link';
import { Button } from '@/components/button';
import { ChildDetails, type Child, type Guardian, type IdentityLabels } from '@/components/child-details';
import { Notice } from '@/components/notice';
import { Panel } from '@/components/panel';
import { PortalLayout } from '@/components/portal-layout';
import { StatusBadge, statusNames, type ApplicationStatus } from '@/components/status-badge';
import { localDate, localDateTime } from '@/lib/dates';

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
        student_identity: string | null;
    } & Omit<Child, 'phone' | 'email' | 'identity'> &
        Guardian;
    history: { id: number; status: ApplicationStatus; by: string; at: string }[];
    labels: IdentityLabels;
    /** The number of the student record made from it, if there is one. */
    student: string | null;
    can_decide: boolean;
    can_enrol: boolean;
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

/** From an accepted application to a student record. Also says why an older page could not do something. */
function StudentRecord({
    reference,
    student,
    canCreate,
}: {
    reference: string;
    student: string | null;
    canCreate: boolean;
}) {
    const { errors, user } = usePage().props;
    const problem = useRef<HTMLDivElement>(null);
    const [sending, setSending] = useState(false);

    // The pressed button may be gone, so keyboard users continue from the answer.
    useEffect(() => {
        if (errors.student) problem.current?.focus();
    }, [errors]);

    return (
        <Panel title="Student record">
            <div ref={problem} tabIndex={-1} className="outline-none">
                {errors.student && (
                    <div className="mb-4">
                        <Notice tone="danger">{errors.student}</Notice>
                    </div>
                )}
            </div>
            {student && (
                <p className="text-sm text-muted">
                    This child is on record as{' '}
                    {user?.permissions.includes('students.view') ? (
                        <Link
                            href={`/app/students/${student}`}
                            className="font-semibold text-brand-dark underline underline-offset-4"
                        >
                            {student}
                        </Link>
                    ) : (
                        student
                    )}
                    . The decision can no longer change.
                </p>
            )}
            {canCreate && (
                <>
                    <Button
                        busy={sending}
                        onClick={() =>
                            router.post(
                                `/app/admissions/${reference}/student`,
                                {},
                                { onStart: () => setSending(true), onFinish: () => setSending(false) },
                            )
                        }
                    >
                        Create student record
                    </Button>
                    <p className="mt-4 text-sm text-muted">
                        This copies the details on this page. It sends no message and creates no account.
                        Afterwards the decision can no longer change.
                    </p>
                </>
            )}
        </Panel>
    );
}

export default function Application(props: Props) {
    const { application, history, labels, student, can_decide, can_enrol } = props;
    const { errors } = usePage().props;

    return (
        <PortalLayout title={`Application ${application.reference}`}>
            <BackLink href="/app/admissions">Applications</BackLink>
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
                <ChildDetails
                    place={application}
                    child={{
                        ...application,
                        phone: application.student_phone,
                        email: application.student_email,
                        identity: application.student_identity,
                    }}
                    guardian={application}
                    labels={labels}
                />

                <div className="grid gap-5 lg:gap-6">
                    {can_decide && <Decision reference={application.reference} status={application.status} />}
                    {(student || can_enrol || errors.student) && (
                        <StudentRecord
                            reference={application.reference}
                            student={student}
                            canCreate={can_enrol}
                        />
                    )}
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

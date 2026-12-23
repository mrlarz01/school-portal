import { Link, usePage } from '@inertiajs/react';
import { useEffect, useRef } from 'react';
import { BackLink } from '@/components/back-link';
import { ChildDetails, type Child, type Guardian, type IdentityLabels } from '@/components/child-details';
import { Notice } from '@/components/notice';
import { Panel } from '@/components/panel';
import { PortalLayout } from '@/components/portal-layout';
import { localDateTime } from '@/lib/dates';

type Props = {
    student: {
        number: string;
        name: string;
        class: string;
        branch: string;
        application: string;
        created_by: string;
        created_at: string;
    } & Child &
        Guardian;
    labels: IdentityLabels;
};

export default function Student({ student, labels }: Props) {
    const { status, user } = usePage().props;
    const answer = useRef<HTMLDivElement>(null);

    // The pressed button was on the page before, so keyboard users continue from the answer.
    useEffect(() => {
        if (status) answer.current?.focus();
    }, [status]);

    return (
        <PortalLayout title={`Student ${student.number}`}>
            <BackLink href="/app/students">Students</BackLink>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight wrap-anywhere">{student.name}</h1>
            <p className="mt-1 text-sm text-muted">{student.number}</p>
            <div ref={answer} tabIndex={-1} className="outline-none">
                {status && (
                    <div className="mt-5">
                        <Notice tone="success">{status}</Notice>
                    </div>
                )}
            </div>

            <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-6">
                <ChildDetails place={student} child={student} guardian={student} labels={labels} />
                <Panel title="Record">
                    <p className="text-sm font-semibold">Created by {student.created_by}</p>
                    <p className="text-xs text-muted">{localDateTime(student.created_at)}</p>
                    <p className="mt-4 text-sm text-muted">
                        Copied from application{' '}
                        {user?.permissions.includes('admissions.view') ? (
                            <Link
                                href={`/app/admissions/${student.application}`}
                                className="font-semibold text-brand-dark underline underline-offset-4"
                            >
                                {student.application}
                            </Link>
                        ) : (
                            student.application
                        )}
                        .
                    </p>
                </Panel>
            </div>
        </PortalLayout>
    );
}

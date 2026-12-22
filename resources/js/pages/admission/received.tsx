import { usePage } from '@inertiajs/react';
import { ButtonLink } from '@/components/button';
import { PageIntro, PublicLayout } from '@/components/public-layout';

export default function Received({ reference }: { reference: string }) {
    const { school } = usePage().props;

    return (
        <PublicLayout title="Application received" description="Your application has been saved.">
            <PageIntro
                title="Application received"
                intro="Thank you. The office will read it and contact the guardian you named."
            >
                <p className="mt-8 border-l-4 border-brand pl-5">
                    <span className="block text-sm text-muted">Your reference. Please write it down.</span>
                    <strong className="text-3xl tracking-tight">{reference}</strong>
                </p>
                {school.contact_email && (
                    <p className="mt-6 max-w-2xl text-muted">
                        Something to correct? Write to {school.contact_email} and give this reference.
                    </p>
                )}
                <div className="mt-8">
                    <ButtonLink href="/" variant="secondary">
                        Go to the start page
                    </ButtonLink>
                </div>
            </PageIntro>
        </PublicLayout>
    );
}

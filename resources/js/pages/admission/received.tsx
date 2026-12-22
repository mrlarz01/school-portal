import { usePage } from '@inertiajs/react';
import { ButtonLink } from '@/components/button';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { PageBand, PublicLayout } from '@/components/public-layout';

export default function Received({ reference }: { reference: string }) {
    const { school } = usePage().props;

    return (
        <PublicLayout title="Application received" description="Your application has been saved.">
            <PageBand
                title="Application received"
                here="Admission"
                intro="Thank you. The office will read it and contact the guardian you named."
            >
                <Card className="mx-auto max-w-140 text-center">
                    <span className="mx-auto grid size-16 place-content-center rounded-full bg-brand-tint text-brand-dark">
                        <Icon name="check" className="size-9" />
                    </span>
                    <p className="mt-6">
                        <span className="block text-sm text-muted">
                            Your reference. Please write it down.
                        </span>
                        <strong className="text-3xl tracking-tight">{reference}</strong>
                    </p>
                    {school.contact_email && (
                        <p className="mt-5 text-muted">
                            Something to correct? Write to {school.contact_email} and give this reference.
                        </p>
                    )}
                    <div className="mt-7">
                        <ButtonLink href="/" variant="secondary">
                            Go to the start page
                        </ButtonLink>
                    </div>
                </Card>
            </PageBand>
        </PublicLayout>
    );
}

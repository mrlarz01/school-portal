import { usePage } from '@inertiajs/react';
import { LegalPage } from '@/components/legal-page';

// A lawyer must review this text before a real school uses it.
export default function Terms() {
    const { school } = usePage().props;
    const office = school.contact_email ?? 'the school office';

    return (
        <LegalPage
            title="Terms and conditions"
            description={`The rules for using the ${school.school_name} website and portal.`}
            revised="22 December 2026"
            sections={[
                {
                    title: 'Agreement',
                    text: [
                        'By using this site you accept these terms. If you do not accept them, please do not use it.',
                    ],
                },
                {
                    title: 'Applying for a place',
                    text: [
                        'An application is a request, not an offer. The school decides on each application and will contact the guardian named on it.',
                        "Apply only for a child you are responsible for, or with their guardian's permission.",
                    ],
                },
                {
                    title: 'True information',
                    text: [
                        'Give correct details, and tell the office if they change. Wrong details can delay or end an application.',
                    ],
                },
                {
                    title: 'Portal accounts',
                    text: [
                        'The school creates portal accounts. Keep your password to yourself. Tell the office at once if you think someone else knows it.',
                    ],
                },
                {
                    title: 'Acceptable use',
                    text: [
                        "Do not try to reach another person's records, send false applications, or disturb the site for others.",
                    ],
                },
                {
                    title: 'Content',
                    text: [
                        'The text and images on this site belong to the school or are used with permission. Ask before you reuse them.',
                    ],
                },
                {
                    title: 'Other services',
                    text: [
                        'Links to WhatsApp and Google Maps open services we do not control. Their own terms apply.',
                    ],
                },
                {
                    title: 'Availability',
                    text: [
                        'We try to keep the site correct and available, but we cannot promise that it always will be.',
                    ],
                },
                {
                    title: 'Changes',
                    text: ['We may update these terms. The date at the top shows the latest revision.'],
                },
                { title: 'Questions', text: [`Write to ${office}.`] },
            ]}
        />
    );
}

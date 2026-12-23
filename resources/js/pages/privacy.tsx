import { usePage } from '@inertiajs/react';
import { LegalPage } from '@/components/legal-page';

// A plain description of what this software does. A lawyer must review it
// before a real school uses it: see docs/13-SECURITY-PRIVACY.md.
export default function Privacy() {
    const { school } = usePage().props;
    const office = school.contact_email ?? 'the school office';

    return (
        <LegalPage
            title="Privacy policy"
            description={`What ${school.school_name} collects through this site, why, and what you can ask for.`}
            revised="22 December 2026"
            sections={[
                {
                    title: 'Who is responsible',
                    text: [
                        `${school.school_name} decides how the information on this site is used. For any question, write to ${office}.`,
                    ],
                },
                {
                    title: 'What we collect when you apply',
                    text: [
                        'About the student: name, date of birth, gender, home address and the class you want. Email, phone number, identity number, birth record number and most recent school are optional.',
                        'About the parent or guardian: name, email and phone number. An identity number is optional.',
                    ],
                },
                {
                    title: 'What we collect when you visit or sign in',
                    text: [
                        'For every visit: your internet address, your browser type and the time, kept for a short time after your last page, to run and protect the site.',
                        'For an account: your email or phone number, and your password in a scrambled form that cannot be read back.',
                    ],
                },
                {
                    title: 'What we do not collect',
                    text: [
                        'The contact form stores nothing here. It opens your own WhatsApp or email app, and that service handles your message under its own policy.',
                        'This site has no advertising and no visitor tracking.',
                    ],
                },
                {
                    title: 'Why we use it',
                    text: [
                        'To decide on an application, to contact the guardian about it, to keep a student record once a place is accepted, and to run accounts for people the school has given access to. For nothing else.',
                    ],
                },
                {
                    title: 'Who can see it',
                    text: [
                        'School staff who handle admissions or student records, and the company that hosts this site on our behalf. We do not sell personal information.',
                    ],
                },
                {
                    title: 'How we protect it',
                    text: [
                        'Identity numbers and birth record numbers are encrypted in our database. No system is perfectly safe, so please leave optional numbers empty if you prefer to give them in person.',
                    ],
                },
                {
                    title: 'How long we keep it',
                    text: [
                        'As long as we need it to handle the application or keep the student record, or as long as the law requires. Ask the office to delete an application you no longer want.',
                    ],
                },
                {
                    title: 'Cookies',
                    text: [
                        'We use only the cookies the site needs: one for your visit, one that protects forms from misuse, and one that keeps you signed in if you ask for it.',
                    ],
                },
                {
                    title: 'Your choices',
                    text: [
                        `You can ask to see, correct or delete what we hold about you or your child. Write to ${office}. We may need to check who you are first.`,
                    ],
                },
            ]}
        />
    );
}

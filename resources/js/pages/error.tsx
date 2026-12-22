import { PageShell } from '@/components/page-shell';
import { TextLink } from '@/components/text-link';

const messages: Record<number, [title: string, text: string]> = {
    403: ['You cannot open this page', 'Your account does not have access to it.'],
    404: ['Page not found', 'The address may be wrong, or the page may have moved.'],
    419: ['This page has expired', 'It was open for too long. Go back and try again.'],
    429: ['Too many attempts', 'Wait one minute, then try again.'],
    503: ['Down for maintenance', 'The portal will be back shortly.'],
};

export default function ErrorPage({ status }: { status: number }) {
    const [title, text] = messages[status] ?? [
        'Something went wrong',
        'The problem is on our side. Try again in a moment.',
    ];

    return (
        <PageShell title={title} intro={text}>
            <TextLink href="/">Go to the start page</TextLink>
        </PageShell>
    );
}

import { useForm, usePage } from '@inertiajs/react';
import { Button } from '@/components/button';
import { PageShell } from '@/components/page-shell';

export default function PortalUnavailable() {
    const { user } = usePage().props;
    const form = useForm({});

    return (
        <PageShell
            title="Portal not available yet"
            intro={`You are signed in${user ? ` as ${user.name}` : ''}. The portal pages are still being built.`}
        >
            <Button variant="secondary" busy={form.processing} onClick={() => form.post('/logout')}>
                Sign out
            </Button>
        </PageShell>
    );
}

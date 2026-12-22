import { useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { Button } from '@/components/button';
import { TextField } from '@/components/field';
import { Notice } from '@/components/notice';
import { PageShell } from '@/components/page-shell';
import { TextLink } from '@/components/text-link';

export default function ForgotPassword() {
    const { status } = usePage().props;
    const form = useForm({ email: '' });

    function submit(event: FormEvent) {
        event.preventDefault();
        form.post('/forgot-password');
    }

    return (
        <PageShell
            title="Reset your password"
            intro="Enter your email and we will send you a link to set a new password."
        >
            <form onSubmit={submit} noValidate className="grid gap-6">
                {status && <Notice tone="success">{status}</Notice>}
                <TextField
                    label="Email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={form.data.email}
                    onChange={(event) => form.setData('email', event.target.value)}
                    error={form.errors.email}
                />
                <Button type="submit" busy={form.processing}>
                    {form.processing ? 'Sending…' : 'Send reset link'}
                </Button>
                <TextLink href="/login">Back to sign in</TextLink>
            </form>
        </PageShell>
    );
}

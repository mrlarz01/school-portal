import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { Button } from '@/components/button';
import { PasswordField } from '@/components/field';
import { Notice } from '@/components/notice';
import { PageShell } from '@/components/page-shell';
import { TextLink } from '@/components/text-link';

export default function ResetPassword({ token, email }: { token: string; email: string }) {
    const form = useForm({ token, email, password: '', password_confirmation: '' });

    function submit(event: FormEvent) {
        event.preventDefault();
        form.post('/reset-password', { onError: () => form.reset('password', 'password_confirmation') });
    }

    return (
        <PageShell title="Set a new password" intro={email ? `For ${email}` : undefined}>
            <form onSubmit={submit} noValidate className="grid gap-3.5">
                {form.errors.email && (
                    <Notice tone="danger">
                        {form.errors.email} <TextLink href="/forgot-password">Get a new link</TextLink>
                    </Notice>
                )}
                {/* Lets password managers save the new password against the right account. */}
                <input type="hidden" name="email" autoComplete="username" value={form.data.email} />
                <PasswordField
                    label="New password"
                    icon="lock"
                    filled
                    name="password"
                    hint="At least 10 characters."
                    autoComplete="new-password"
                    required
                    value={form.data.password}
                    onChange={(event) => form.setData('password', event.target.value)}
                    error={form.errors.password}
                />
                <PasswordField
                    label="Confirm new password"
                    icon="lock"
                    filled
                    name="password_confirmation"
                    autoComplete="new-password"
                    required
                    value={form.data.password_confirmation}
                    onChange={(event) => form.setData('password_confirmation', event.target.value)}
                />
                <Button
                    type="submit"
                    variant="submit"
                    className="uppercase tracking-wide"
                    busy={form.processing}
                >
                    {form.processing ? 'Saving…' : 'Save new password'}
                </Button>
            </form>
        </PageShell>
    );
}

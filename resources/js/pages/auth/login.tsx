import { useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { Button } from '@/components/button';
import { PasswordField, TextField } from '@/components/field';
import { Notice } from '@/components/notice';
import { PageShell } from '@/components/page-shell';
import { TextLink } from '@/components/text-link';

export default function Login() {
    const { school, status } = usePage().props;
    const form = useForm({ login: '', password: '', remember: false });

    function submit(event: FormEvent) {
        event.preventDefault();
        form.post('/login', { onError: () => form.reset('password') });
    }

    return (
        <PageShell
            title="Sign in"
            footer={
                school.contact_email && (
                    <p className="text-sm text-muted">
                        No account, or locked out? Write to{' '}
                        <a
                            className="font-semibold text-ink underline underline-offset-4"
                            href={`mailto:${school.contact_email}`}
                        >
                            {school.contact_email}
                        </a>
                        .
                    </p>
                )
            }
        >
            <form onSubmit={submit} noValidate className="grid gap-6">
                {status && <Notice tone="success">{status}</Notice>}
                <TextField
                    label="Email or phone number"
                    name="login"
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    value={form.data.login}
                    onChange={(event) => form.setData('login', event.target.value)}
                    error={form.errors.login}
                />
                <PasswordField
                    label="Password"
                    name="password"
                    autoComplete="current-password"
                    required
                    value={form.data.password}
                    onChange={(event) => form.setData('password', event.target.value)}
                    error={form.errors.password}
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="flex min-h-11 items-center gap-3 text-sm">
                        <input
                            type="checkbox"
                            name="remember"
                            className="size-5 accent-brand"
                            checked={form.data.remember}
                            onChange={(event) => form.setData('remember', event.target.checked)}
                        />
                        Keep me signed in
                    </label>
                    <span className="text-sm">
                        <TextLink href="/forgot-password">Forgot password?</TextLink>
                    </span>
                </div>
                <Button type="submit" busy={form.processing}>
                    {form.processing ? 'Signing in…' : 'Sign in'}
                </Button>
            </form>
        </PageShell>
    );
}

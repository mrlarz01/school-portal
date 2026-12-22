import { Link, useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { PasswordField, TextField } from '@/components/field';
import { Notice } from '@/components/notice';
import { PageBand, PublicLayout } from '@/components/public-layout';
import { TextLink } from '@/components/text-link';

export default function Login() {
    const { school, status } = usePage().props;
    const form = useForm({ login: '', password: '', remember: false });

    function submit(event: FormEvent) {
        event.preventDefault();
        form.post('/login', { onError: () => form.reset('password') });
    }

    return (
        <PublicLayout title="Sign in" description={`Sign in to the ${school.school_name} portal.`}>
            <PageBand title="Welcome back" here="Sign in" intro="Your account, in one place.">
                <Card className="mx-auto max-w-140">
                    <h2 className="text-2xl font-extrabold tracking-tight">Sign in</h2>
                    <p className="mt-1 mb-7 text-sm text-muted">
                        Use the email or phone number the school has for you.
                    </p>
                    <form onSubmit={submit} noValidate className="grid gap-3.5">
                        {status && <Notice tone="success">{status}</Notice>}
                        <TextField
                            label="Email or phone number"
                            icon="email"
                            filled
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
                            icon="lock"
                            filled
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
                        <Button
                            type="submit"
                            variant="submit"
                            className="uppercase tracking-wide"
                            busy={form.processing}
                        >
                            {form.processing ? 'Signing in…' : 'Sign in'}
                        </Button>
                    </form>
                    <div className="mt-7 grid justify-items-center gap-2 text-center text-sm text-muted">
                        {school.contact_email && (
                            <p>
                                No account, or locked out? Write to{' '}
                                <a
                                    className="font-bold text-brand-dark hover:underline"
                                    href={`mailto:${school.contact_email}`}
                                >
                                    {school.contact_email}
                                </a>
                            </p>
                        )}
                        <p className="flex gap-4">
                            <Link className="py-1 hover:underline" href="/privacy-policy">
                                Privacy policy
                            </Link>
                            <Link className="py-1 hover:underline" href="/terms-and-conditions">
                                Terms
                            </Link>
                        </p>
                    </div>
                </Card>
            </PageBand>
        </PublicLayout>
    );
}

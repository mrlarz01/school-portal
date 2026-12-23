import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { BackLink } from '@/components/back-link';
import { Button } from '@/components/button';
import { TextField } from '@/components/field';
import { Panel } from '@/components/panel';
import { PortalLayout } from '@/components/portal-layout';
import { AccessFields, type Access, type Choices } from '@/components/staff-access';

export default function NewPerson({ choices }: { choices: Choices }) {
    const form = useForm<{ name: string; email: string } & Access>({
        name: '',
        email: '',
        permissions: [],
        // With one branch there is nothing to choose.
        branches: choices.branches.length === 1 ? choices.branches.map(({ id }) => id) : [],
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        form.post('/app/staff');
    }

    return (
        <PortalLayout title="Add a person">
            <BackLink href="/app/staff">Staff</BackLink>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight">Add a person</h1>
            <p className="mt-1 text-sm text-muted">
                You get a link to send them. They use it to choose their own password.
            </p>

            <form onSubmit={submit} noValidate className="mt-6 grid max-w-3xl gap-5 lg:gap-6">
                <Panel title="Person">
                    <div className="grid gap-5 sm:grid-cols-2">
                        <TextField
                            label="Full name"
                            name="name"
                            autoComplete="off"
                            required
                            value={form.data.name}
                            onChange={(event) => form.setData('name', event.target.value)}
                            error={form.errors.name}
                        />
                        <TextField
                            label="Email"
                            type="email"
                            name="email"
                            autoComplete="off"
                            hint="They sign in with it."
                            required
                            value={form.data.email}
                            onChange={(event) => form.setData('email', event.target.value)}
                            error={form.errors.email}
                        />
                    </div>
                </Panel>
                <Panel title="Access">
                    <AccessFields
                        choices={choices}
                        value={form.data}
                        errors={form.errors}
                        onChange={(change) => form.setData({ ...form.data, ...change })}
                    />
                </Panel>
                <div>
                    <Button type="submit" busy={form.processing}>
                        {form.processing ? 'Adding…' : 'Add person'}
                    </Button>
                </div>
            </form>
        </PortalLayout>
    );
}

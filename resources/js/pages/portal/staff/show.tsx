import { router, useForm, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { BackLink } from '@/components/back-link';
import { Button } from '@/components/button';
import { TextField } from '@/components/field';
import { Notice } from '@/components/notice';
import { Panel } from '@/components/panel';
import { PortalLayout } from '@/components/portal-layout';
import { AccessFields, permissionNames, type Access, type Choices } from '@/components/staff-access';
import { localDateTime } from '@/lib/dates';

type Action = 'added' | 'access' | 'link';

type Props = {
    person: { id: number; name: string; email: string; is_you: boolean; can_change: boolean } & Access;
    choices: Choices;
    history: { id: number; action: Action; by: string; at: string }[];
};

const actionNames: Record<Action, string> = {
    added: 'Added',
    access: 'Access changed',
    link: 'New link made',
};

/** The answer to the last press, and the link while there is one. Takes the focus when it changes. */
function Answer({ name }: { name: string }) {
    const { props, flash } = usePage();
    const box = useRef<HTMLDivElement>(null);
    const [copied, setCopied] = useState(false);
    const { link } = flash;
    const problem = props.errors.seen;
    const answer = `${props.status ?? ''} ${link ?? ''} ${problem ?? ''}`.trim();

    useEffect(() => {
        if (answer) box.current?.focus();
    }, [answer]);

    async function copy() {
        try {
            await navigator.clipboard.writeText(link ?? '');
            setCopied(true);
        } catch {
            // Not allowed here: the field can still be selected and copied by hand.
            box.current?.querySelector('input')?.select();
        }
    }

    return (
        <div ref={box} tabIndex={-1} className="outline-none">
            {props.status && (
                <div className="mt-5">
                    <Notice tone="success">{props.status}</Notice>
                </div>
            )}
            {problem && (
                <div className="mt-5">
                    <Notice tone="danger">{problem}</Notice>
                </div>
            )}
            {link && (
                <div className="mt-5">
                    <Panel title={`Link for ${name}`}>
                        <p className="text-sm text-muted">
                            Send it to {name} yourself, and to nobody else: whoever opens it can set the
                            password. It works once, for one hour. This page shows it only now.
                        </p>
                        <div className="mt-4 grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                            <TextField
                                label="Link"
                                name="link"
                                readOnly
                                value={link}
                                onFocus={(event) => event.target.select()}
                            />
                            <Button className="sm:mb-0.5" onClick={copy}>
                                {copied ? 'Copied' : 'Copy link'}
                            </Button>
                        </div>
                        <p role="status" className="sr-only">
                            {copied && 'Link copied'}
                        </p>
                    </Panel>
                </div>
            )}
        </div>
    );
}

function AccessForm({ person, choices, seen }: Pick<Props, 'person' | 'choices'> & { seen: number }) {
    const form = useForm<Access>({ permissions: person.permissions, branches: person.branches });

    function save(access: Access) {
        form.transform(() => ({ ...access, seen }));
        form.put(`/app/staff/${person.id}/access`);
    }

    function submit(event: FormEvent) {
        event.preventDefault();
        save(form.data);
    }

    return (
        <form onSubmit={submit} noValidate>
            <AccessFields
                choices={choices}
                value={form.data}
                errors={form.errors}
                onChange={(change) => form.setData({ ...form.data, ...change })}
            />
            <div className="mt-6 flex flex-wrap gap-3">
                <Button type="submit" busy={form.processing}>
                    Save access
                </Button>
                {person.permissions.length > 0 && (
                    <Button
                        variant="secondary"
                        busy={form.processing}
                        onClick={() => save({ permissions: [], branches: person.branches })}
                    >
                        Remove all access
                    </Button>
                )}
            </div>
        </form>
    );
}

function AccessList({ person, choices }: Pick<Props, 'person' | 'choices'>) {
    return (
        <div className="grid gap-4 text-sm">
            <ul className="grid gap-1.5 font-semibold">
                {person.permissions.map((name) => (
                    <li key={name}>{permissionNames[name].label}</li>
                ))}
            </ul>
            <p>
                {choices.branches
                    .filter(({ id }) => person.branches.includes(id))
                    .map(({ name }) => name)
                    .join(', ')}
            </p>
            <p className="text-muted">
                {person.is_you
                    ? 'This is you. Nobody can change their own access.'
                    : 'They have access that you do not have, so you cannot change it.'}
            </p>
        </div>
    );
}

export default function Person({ person, choices, history }: Props) {
    const [making, setMaking] = useState(false);

    return (
        <PortalLayout title={person.name}>
            <BackLink href="/app/staff">Staff</BackLink>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight wrap-anywhere">{person.name}</h1>
            <p className="mt-1 text-sm text-muted wrap-anywhere">
                {person.email}
                {person.permissions.length === 0 && ', no access'}
            </p>
            {/* Starts afresh with every new link, so "Copied" never speaks of an old one. */}
            <Answer key={history[0]?.id ?? 0} name={person.name} />

            <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-6">
                <Panel title="Access">
                    {person.can_change ? (
                        <AccessForm
                            // The boxes follow what was saved, also when "Remove all access" did it.
                            key={[...person.permissions, ...person.branches].join()}
                            person={person}
                            choices={choices}
                            seen={history[0]?.id ?? 0}
                        />
                    ) : (
                        <AccessList person={person} choices={choices} />
                    )}
                </Panel>
                <div className="grid gap-5 lg:gap-6">
                    {person.can_change && (
                        <Panel title="Password">
                            <p className="text-sm text-muted">
                                If they lost their link or forgot their password, make a new link. Their
                                current password works until they use it.
                            </p>
                            <Button
                                variant="secondary"
                                className="mt-4"
                                busy={making}
                                onClick={() =>
                                    router.post(
                                        `/app/staff/${person.id}/link`,
                                        {},
                                        {
                                            onStart: () => setMaking(true),
                                            onFinish: () => setMaking(false),
                                        },
                                    )
                                }
                            >
                                Make a new link
                            </Button>
                        </Panel>
                    )}
                    <Panel title="History">
                        {history.length === 0 ? (
                            <p className="text-sm text-muted">No changes recorded.</p>
                        ) : (
                            <ol className="grid gap-4 text-sm">
                                {history.map((entry) => (
                                    <li key={entry.id}>
                                        <p className="font-semibold">
                                            {actionNames[entry.action]} by {entry.by}
                                        </p>
                                        <p className="text-xs text-muted">{localDateTime(entry.at)}</p>
                                    </li>
                                ))}
                            </ol>
                        )}
                    </Panel>
                </div>
            </div>
        </PortalLayout>
    );
}

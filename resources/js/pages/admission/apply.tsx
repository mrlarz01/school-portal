import { useForm, usePage } from '@inertiajs/react';
import { useRef, useState, type FormEvent } from 'react';
import { flushSync } from 'react-dom';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { SelectField, TextAreaField, TextField } from '@/components/field';
import { Icon } from '@/components/icon';
import { NeedsScript } from '@/components/needs-script';
import { Notice } from '@/components/notice';
import { PageBand, PublicLayout } from '@/components/public-layout';
import { Steps } from '@/components/steps';
import { TextLink } from '@/components/text-link';
import { checkStep, emptyApplication, isRequired, stepOf, steps, type Field } from '@/lib/admission';

type Option = { id: number; name: string };
type Props = {
    identity: { label: string; hint: string; birth_record_label: string; pattern: string };
    branches: (Option & { classes: Option[] })[];
};

const options = (items: Option[]) => items.map(({ id, name }) => ({ value: String(id), label: name }));

export default function Apply({ identity, branches }: Props) {
    const { school } = usePage().props;
    const form = useForm(emptyApplication);
    const { data, processing } = form;
    // "form" is not a field: the server uses it for a problem with the whole request.
    const errors: Partial<Record<Field | 'form', string>> = form.errors;
    const [step, setStep] = useState(0);
    const element = useRef<HTMLFormElement>(null);
    const heading = useRef<HTMLHeadingElement>(null);
    const current = steps[step] ?? steps[0]!;
    const last = step === steps.length - 1;
    const classes = branches.find(({ id }) => String(id) === data.branch_id)?.classes ?? [];

    function goTo(next: number) {
        flushSync(() => setStep(next));
        heading.current?.focus();
    }

    function focusFirstError() {
        element.current?.querySelector<HTMLElement>('[aria-invalid]')?.focus();
    }

    function submit(event: FormEvent) {
        event.preventDefault();
        if (processing) return;

        const problems = checkStep(step, data, identity.pattern);
        flushSync(() => {
            form.clearErrors();
            form.setError(problems as Record<Field, string>);
        });

        if (Object.keys(problems).length > 0) return focusFirstError();
        if (!last) return goTo(step + 1);

        form.post('/admission', {
            preserveScroll: true,
            onError: (serverErrors) => {
                flushSync(() => setStep(stepOf(serverErrors) ?? step));
                focusFirstError();
            },
        });
    }

    const field = (name: Field) => ({
        name,
        value: data[name],
        error: errors[name],
        optional: !isRequired(name),
        onChange: (event: { target: { value: string } }) => {
            form.setData(name, event.target.value);
            form.clearErrors(name);
        },
    });

    return (
        <PublicLayout
            title="Admission"
            description={`Apply for a place at ${school.school_name}. Four short steps, no account needed.`}
        >
            <PageBand
                title="Apply for a place"
                here="Admission"
                intro="Four short steps. You do not need an account. The office reads your application and contacts you."
            >
                <Card>
                    {branches.length === 0 ? (
                        <p>
                            Applications are not open on this site yet. Please{' '}
                            <TextLink href="/contact">contact the office</TextLink>.
                        </p>
                    ) : (
                        <>
                            <Steps
                                label="Application steps"
                                steps={steps.map(({ name }) => name)}
                                current={step}
                            />
                            <form ref={element} onSubmit={submit} noValidate className="mt-10 grid gap-6">
                                <h2 ref={heading} tabIndex={-1} className="text-xl font-bold outline-none">
                                    <span className="sr-only">
                                        Step {step + 1} of {steps.length}:{' '}
                                    </span>
                                    {current.heading}
                                </h2>

                                <NeedsScript>
                                    {errors.form && <Notice tone="danger">{errors.form}</Notice>}

                                    <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
                                        {step === 0 && (
                                            <>
                                                <TextField
                                                    label="Student's full name"
                                                    maxLength={255}
                                                    icon="person"
                                                    wide
                                                    {...field('student_name')}
                                                />
                                                <TextField
                                                    label="Date of birth"
                                                    type="date"
                                                    icon="calendar"
                                                    {...field('date_of_birth')}
                                                />
                                                <SelectField
                                                    label="Gender"
                                                    prompt="Choose"
                                                    options={[
                                                        { value: 'female', label: 'Female' },
                                                        { value: 'male', label: 'Male' },
                                                    ]}
                                                    icon="people"
                                                    {...field('gender')}
                                                />
                                                <TextField
                                                    label="Student's email"
                                                    type="email"
                                                    maxLength={255}
                                                    icon="email"
                                                    {...field('student_email')}
                                                />
                                                <TextField
                                                    label="Student's phone number"
                                                    type="tel"
                                                    maxLength={30}
                                                    icon="phone"
                                                    {...field('student_phone')}
                                                />
                                            </>
                                        )}

                                        {step === 1 && (
                                            <>
                                                <TextAreaField
                                                    label="Home address"
                                                    rows={3}
                                                    maxLength={500}
                                                    autoComplete="street-address"
                                                    icon="home"
                                                    wide
                                                    {...field('address')}
                                                />
                                                <TextField
                                                    label={identity.label}
                                                    hint={identity.hint}
                                                    maxLength={30}
                                                    icon="card"
                                                    {...field('student_identity')}
                                                />
                                                <TextField
                                                    label={identity.birth_record_label}
                                                    maxLength={30}
                                                    icon="card"
                                                    {...field('birth_record')}
                                                />
                                                <TextField
                                                    label="Most recent school"
                                                    maxLength={255}
                                                    icon="school"
                                                    wide
                                                    {...field('recent_school')}
                                                />
                                            </>
                                        )}

                                        {step === 2 && (
                                            <>
                                                <TextField
                                                    label="Guardian's full name"
                                                    maxLength={255}
                                                    autoComplete="name"
                                                    icon="person"
                                                    wide
                                                    {...field('guardian_name')}
                                                />
                                                <TextField
                                                    label="Guardian's email"
                                                    type="email"
                                                    maxLength={255}
                                                    autoComplete="email"
                                                    icon="email"
                                                    {...field('guardian_email')}
                                                />
                                                <TextField
                                                    label="Guardian's phone number"
                                                    type="tel"
                                                    maxLength={30}
                                                    autoComplete="tel"
                                                    icon="phone"
                                                    {...field('guardian_phone')}
                                                />
                                                <TextField
                                                    label={identity.label}
                                                    hint={identity.hint}
                                                    maxLength={30}
                                                    icon="card"
                                                    wide
                                                    {...field('guardian_identity')}
                                                />
                                            </>
                                        )}

                                        {step === 3 && (
                                            <>
                                                <SelectField
                                                    label="Branch"
                                                    prompt="Choose a branch"
                                                    options={options(branches)}
                                                    icon="pin"
                                                    {...field('branch_id')}
                                                    onChange={(event) => {
                                                        // Classes belong to a branch, so the old choice no longer fits.
                                                        form.setData({
                                                            ...data,
                                                            branch_id: event.target.value,
                                                            class_id: '',
                                                        });
                                                        form.clearErrors('branch_id', 'class_id');
                                                    }}
                                                />
                                                <SelectField
                                                    label="Class"
                                                    prompt={
                                                        data.branch_id
                                                            ? 'Choose a class'
                                                            : 'Choose a branch first'
                                                    }
                                                    options={options(classes)}
                                                    disabled={!data.branch_id}
                                                    icon="school"
                                                    {...field('class_id')}
                                                />
                                                <p className="text-sm text-muted sm:col-span-2">
                                                    We use these details only to handle this application. Read
                                                    the{' '}
                                                    <a
                                                        href="/privacy-policy"
                                                        target="_blank"
                                                        className="font-semibold text-brand-dark underline underline-offset-4"
                                                    >
                                                        privacy policy (opens in a new tab)
                                                    </a>
                                                    .
                                                </p>
                                            </>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap justify-between gap-3 border-t border-line pt-5">
                                        {step > 0 && (
                                            <Button variant="soft" onClick={() => goTo(step - 1)}>
                                                <Icon name="arrow-back" className="size-4.5" />
                                                Back
                                            </Button>
                                        )}
                                        <Button
                                            type="submit"
                                            variant="submit"
                                            busy={processing}
                                            className="ml-auto"
                                        >
                                            {last ? (processing ? 'Sending…' : 'Send application') : 'Next'}
                                            {!last && <Icon name="arrow-forward" className="size-4.5" />}
                                        </Button>
                                    </div>
                                </NeedsScript>
                            </form>
                            <p className="mt-6 text-center text-sm text-muted">
                                Already have an account? <TextLink href="/login">Sign in</TextLink>
                            </p>
                        </>
                    )}
                </Card>
            </PageBand>
        </PublicLayout>
    );
}

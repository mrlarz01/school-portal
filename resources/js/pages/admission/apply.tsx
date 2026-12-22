import { useForm, usePage } from '@inertiajs/react';
import { useRef, useState, type FormEvent } from 'react';
import { flushSync } from 'react-dom';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { SelectField, TextAreaField, TextField } from '@/components/field';
import { NeedsScript } from '@/components/needs-script';
import { Notice } from '@/components/notice';
import { PageIntro, PublicLayout } from '@/components/public-layout';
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
            <PageIntro
                title="Apply for a place"
                intro="Four short steps. You do not need an account. The office reads your application and contacts you."
            />
            <div className="bg-canvas px-4 py-10 sm:py-14">
                <Card className="mx-auto max-w-2xl">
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
                                <h2 ref={heading} tabIndex={-1} className="text-2xl font-bold outline-none">
                                    <span className="sr-only">
                                        Step {step + 1} of {steps.length}:{' '}
                                    </span>
                                    {current.heading}
                                </h2>

                                <NeedsScript>
                                    {errors.form && <Notice tone="danger">{errors.form}</Notice>}

                                    {step === 0 && (
                                        <>
                                            <TextField
                                                label="Student's full name"
                                                maxLength={255}
                                                {...field('student_name')}
                                            />
                                            <TextField
                                                label="Date of birth"
                                                type="date"
                                                {...field('date_of_birth')}
                                            />
                                            <SelectField
                                                label="Gender"
                                                prompt="Choose"
                                                options={[
                                                    { value: 'female', label: 'Female' },
                                                    { value: 'male', label: 'Male' },
                                                ]}
                                                {...field('gender')}
                                            />
                                            <TextField
                                                label="Student's email"
                                                type="email"
                                                maxLength={255}
                                                {...field('student_email')}
                                            />
                                            <TextField
                                                label="Student's phone number"
                                                type="tel"
                                                maxLength={30}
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
                                                {...field('address')}
                                            />
                                            <TextField
                                                label={identity.label}
                                                hint={identity.hint}
                                                maxLength={30}
                                                {...field('student_identity')}
                                            />
                                            <TextField
                                                label={identity.birth_record_label}
                                                maxLength={30}
                                                {...field('birth_record')}
                                            />
                                            <TextField
                                                label="Most recent school"
                                                maxLength={255}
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
                                                {...field('guardian_name')}
                                            />
                                            <TextField
                                                label="Guardian's email"
                                                type="email"
                                                maxLength={255}
                                                autoComplete="email"
                                                {...field('guardian_email')}
                                            />
                                            <TextField
                                                label="Guardian's phone number"
                                                type="tel"
                                                maxLength={30}
                                                autoComplete="tel"
                                                {...field('guardian_phone')}
                                            />
                                            <TextField
                                                label={identity.label}
                                                hint={identity.hint}
                                                maxLength={30}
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
                                                {...field('class_id')}
                                            />
                                            <p className="text-sm text-muted">
                                                We use these details only to handle this application. Read the{' '}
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

                                    <div className="flex flex-wrap justify-between gap-3">
                                        {step > 0 && (
                                            <Button variant="secondary" onClick={() => goTo(step - 1)}>
                                                Back
                                            </Button>
                                        )}
                                        <Button type="submit" busy={processing} className="ml-auto">
                                            {last ? (processing ? 'Sending…' : 'Send application') : 'Next'}
                                        </Button>
                                    </div>
                                </NeedsScript>
                            </form>
                        </>
                    )}
                </Card>
            </div>
        </PublicLayout>
    );
}

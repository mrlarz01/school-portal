import { usePage } from '@inertiajs/react';
import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { Accordion } from '@/components/accordion';
import { Button } from '@/components/button';
import { SelectField, TextAreaField, TextField } from '@/components/field';
import { NeedsScript } from '@/components/needs-script';
import { PageIntro, PublicLayout, Section } from '@/components/public-layout';
import { checkEnquiry, enquiryText, mailtoLink, telLink, whatsappLink, type Enquiry } from '@/lib/enquiry';
import { useReady } from '@/lib/use-ready';
import type { Faq } from '@/types';

export default function Contact({ faqs, classes }: { faqs: Faq[]; classes: string[] }) {
    const { school } = usePage().props;
    const { contact_phone, contact_email, whatsapp, address, office_hours, school_name } = school;

    return (
        <PublicLayout
            title="Contact"
            description={`How to reach ${school_name}: phone, WhatsApp, email and address.`}
        >
            <PageIntro title="Talk to the office" intro={office_hours && `We answer ${office_hours}.`} />

            <Section title="Reach us">
                <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
                    {contact_phone && <Way name="Phone" href={telLink(contact_phone)} text={contact_phone} />}
                    {whatsapp && (
                        <Way name="WhatsApp" href={whatsappLink(whatsapp, 'Hello,')} text="Start a chat" />
                    )}
                    {contact_email && (
                        <Way name="Email" href={`mailto:${contact_email}`} text={contact_email} />
                    )}
                    {address && (
                        <Way
                            name="Address"
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
                            text="Open in Google Maps"
                        >
                            {address}
                        </Way>
                    )}
                </dl>
            </Section>

            {(whatsapp || contact_email) && (
                <Section title="Write to us">
                    <EnquiryForm classes={classes} whatsapp={whatsapp} email={contact_email} />
                </Section>
            )}

            {faqs.length > 0 && (
                <Section title="Common questions">
                    <Accordion
                        name="faq"
                        firstOpen
                        items={faqs.map(({ question, answer }) => ({ title: question, content: answer }))}
                    />
                </Section>
            )}
        </PublicLayout>
    );
}

function Way({
    name,
    href,
    text,
    children,
}: {
    name: string;
    href: string;
    text: string;
    children?: ReactNode;
}) {
    return (
        <div className="border-t border-line pt-4">
            <dt className="text-sm text-muted">{name}</dt>
            <dd className="mt-1 text-lg font-bold">
                {children && <span className="block">{children}</span>}
                <a href={href} className="inline-block py-1 text-brand-dark underline underline-offset-4">
                    {text}
                </a>
            </dd>
        </div>
    );
}

type FormProps = { classes: string[]; whatsapp: string | null; email: string | null };

/** Prepares a message in the visitor's own app. This site stores nothing. */
function EnquiryForm({ classes, whatsapp, email }: FormProps) {
    const form = useRef<HTMLFormElement>(null);
    const ready = useReady();
    const [enquiry, setEnquiry] = useState<Enquiry>({ name: '', phone: '', class_name: '', message: '' });
    const [errors, setErrors] = useState<Partial<Record<keyof Enquiry, string>>>({});

    const field = (name: keyof Enquiry) => ({
        name,
        value: enquiry[name],
        error: errors[name],
        onChange: (event: { target: { value: string } }) => {
            setEnquiry({ ...enquiry, [name]: event.target.value });
            setErrors({ ...errors, [name]: undefined });
        },
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const problems = checkEnquiry(enquiry);
        flushSync(() => setErrors(problems));

        if (Object.keys(problems).length > 0) {
            form.current?.querySelector<HTMLElement>('[aria-invalid]')?.focus();
            return;
        }

        const button = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
        const text = enquiryText(enquiry);

        if (whatsapp && button?.value !== 'email') {
            window.open(whatsappLink(whatsapp, text), '_blank', 'noopener');
        } else if (email) {
            window.location.href = mailtoLink(email, 'Enquiry', text);
        }
    }

    return (
        <form ref={form} onSubmit={submit} noValidate className="grid max-w-xl gap-6">
            <TextField label="Your name" autoComplete="name" {...field('name')} />
            <TextField label="Phone number" type="tel" autoComplete="tel" {...field('phone')} />
            {classes.length > 0 && (
                <SelectField
                    label="Class"
                    optional
                    prompt="Choose a class"
                    options={classes.map((name) => ({ value: name, label: name }))}
                    {...field('class_name')}
                />
            )}
            <TextAreaField label="Message" optional rows={4} {...field('message')} />
            <NeedsScript />
            <div className="flex flex-wrap gap-3">
                {whatsapp && (
                    <Button type="submit" disabled={!ready}>
                        Send on WhatsApp
                    </Button>
                )}
                {email && (
                    <Button
                        type="submit"
                        value="email"
                        disabled={!ready}
                        variant={whatsapp ? 'secondary' : 'primary'}
                    >
                        Send by email
                    </Button>
                )}
            </div>
            <p className="text-sm text-muted">This opens your own app with the message ready to send.</p>
        </form>
    );
}

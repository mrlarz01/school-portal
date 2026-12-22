import { usePage } from '@inertiajs/react';
import { useRef, useState, type FormEvent } from 'react';
import { flushSync } from 'react-dom';
import { Button, ButtonLink } from '@/components/button';
import { Card } from '@/components/card';
import { IconTile, Questions } from '@/components/content';
import { SelectField, TextAreaField, TextField } from '@/components/field';
import { Icon } from '@/components/icon';
import { NeedsScript } from '@/components/needs-script';
import { Hero, PublicLayout, Section } from '@/components/public-layout';
import { ContactLine, Eyebrow, useContacts } from '@/components/school';
import { checkEnquiry, enquiryText, mailtoLink, whatsappLink, type Enquiry } from '@/lib/enquiry';
import type { Faq } from '@/types';

type Props = { image: string | null; faqs: Faq[]; questionsImage: string | null };

export default function Contact({ image, faqs, questionsImage }: Props) {
    const { school, classes } = usePage().props;
    const { contact_email, whatsapp, office_hours, school_name } = school;
    const contacts = useContacts();
    const ways = [contacts.phone, contacts.whatsapp, contacts.email, contacts.address].filter(
        (contact) => contact !== null,
    );

    return (
        <PublicLayout
            title="Contact"
            description={`How to reach ${school_name}: phone, WhatsApp, email and address.`}
            images={[image, questionsImage]}
        >
            <Hero
                here="Contact us"
                badge={['Contact', office_hours]}
                title="Talk to the office"
                text="Ask about fees, classes or a place. Call, write, or come and see the school."
                image={image}
                alt="The school's reception desk"
            >
                <ButtonLink href="/admission">Apply for a place</ButtonLink>
                {contacts.whatsapp && (
                    <ButtonLink href={contacts.whatsapp.href} variant="secondary">
                        <Icon name="whatsapp" className="size-4.5" />
                        Ask on WhatsApp
                    </ButtonLink>
                )}
            </Hero>

            {ways.length > 0 && (
                <Section title="Reach us" intro="Use whichever suits you. We answer during office hours.">
                    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {ways.map(({ icon, label, text, href, action }) => (
                            <li
                                key={label}
                                className="rounded-card border border-line bg-surface p-6.5 shadow-card"
                            >
                                <IconTile name={icon} />
                                <h3 className="mt-4 text-xs font-semibold tracking-wider text-muted uppercase">
                                    {label}
                                </h3>
                                <p className="mt-1 text-lg font-semibold wrap-anywhere">{text}</p>
                                <a
                                    href={href}
                                    className="mt-2 inline-flex items-center gap-2 py-1 text-sm font-bold text-brand-dark hover:underline"
                                >
                                    {action}
                                    <Icon name="arrow-forward" className="size-4" />
                                </a>
                            </li>
                        ))}
                    </ul>
                </Section>
            )}

            {(whatsapp || contact_email) && (
                <section className="bg-canvas">
                    <div className="wrap grid gap-x-16 gap-y-9 py-14 sm:py-20 lg:grid-cols-[1fr_1.25fr]">
                        <div>
                            <Eyebrow>Enquiry</Eyebrow>
                            <h2 className="text-3xl font-bold tracking-tight">Write to us</h2>
                            <p className="mt-3 max-w-lg text-muted">
                                Fill this in and your own WhatsApp or email app opens with the message ready
                                to send.
                            </p>
                            <dl className="mt-6 grid gap-4">
                                {contacts.hours && <ContactLine contact={contacts.hours} />}
                                {contacts.address && <ContactLine contact={contacts.address} />}
                            </dl>
                        </div>
                        <Card>
                            <EnquiryForm classes={classes} whatsapp={whatsapp} email={contact_email} />
                        </Card>
                    </div>
                </section>
            )}

            <Questions items={faqs} image={questionsImage} />
        </PublicLayout>
    );
}

type FormProps = { classes: string[]; whatsapp: string | null; email: string | null };

/** Prepares a message in the visitor's own app. This site stores nothing. */
function EnquiryForm({ classes, whatsapp, email }: FormProps) {
    const form = useRef<HTMLFormElement>(null);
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
        <form ref={form} onSubmit={submit} noValidate>
            <NeedsScript>
                <div className="grid gap-x-3.5 gap-y-6 sm:grid-cols-2">
                    <TextField label="Your name" autoComplete="name" {...field('name')} />
                    <TextField label="Phone number" type="tel" autoComplete="tel" {...field('phone')} />
                </div>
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
                <div className="flex flex-wrap gap-3">
                    {whatsapp && (
                        <Button type="submit">
                            <Icon name="whatsapp" className="size-4.5" />
                            Send on WhatsApp
                        </Button>
                    )}
                    {email && (
                        <Button type="submit" value="email" variant={whatsapp ? 'secondary' : 'primary'}>
                            <Icon name="email" className="size-4.5" />
                            Send by email
                        </Button>
                    )}
                </div>
            </NeedsScript>
        </form>
    );
}

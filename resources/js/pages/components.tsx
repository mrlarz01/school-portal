import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { Accordion } from '@/components/accordion';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Drawer } from '@/components/drawer';
import { PasswordField, SelectField, TextField } from '@/components/field';
import { Notice } from '@/components/notice';
import { Steps } from '@/components/steps';

const branches = [
    { value: 'main', label: 'Main Branch' },
    { value: 'lakeside', label: 'Lakeside Branch' },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <Card>
            <h2 className="mb-6 text-lg font-bold">{title}</h2>
            <div className="grid gap-6">{children}</div>
        </Card>
    );
}

/** Every base component in every state. Served outside production only. */
export default function Components() {
    return (
        <main className="bg-canvas">
            <div className="mx-auto grid max-w-3xl gap-6 px-4 py-10">
                <Head title="Components" />
                <h1 className="text-2xl font-bold">Components</h1>
                <Section title="Buttons">
                    <div className="flex flex-wrap gap-3">
                        <Button>Primary</Button>
                        <Button variant="secondary">Secondary</Button>
                        <Button variant="small">Small</Button>
                        <Button variant="submit">Submit</Button>
                        <Button variant="soft">Back</Button>
                        <Button busy>Saving…</Button>
                        <Button disabled>Disabled</Button>
                    </div>
                </Section>
                <Section title="Fields">
                    <TextField label="Full name" name="name" />
                    <TextField
                        label="Recent school"
                        name="school"
                        optional
                        hint="The last school attended."
                    />
                    <TextField
                        label="Email"
                        name="email"
                        defaultValue="ada@"
                        error="Enter a valid email, such as name@example.com."
                    />
                    <TextField label="With an icon" name="icon" icon="person" />
                    <TextField label="Filled" name="filled" icon="email" filled />
                    <TextField
                        label="Filled, with an error"
                        name="filled-error"
                        icon="email"
                        filled
                        error="Enter your email."
                    />
                    <PasswordField label="Password" name="password" />
                    <SelectField label="Branch" name="branch" prompt="Choose a branch" options={branches} />
                    <SelectField
                        label="Branch with an error"
                        name="branch-error"
                        prompt="Choose a branch"
                        options={branches}
                        error="Choose a branch."
                    />
                </Section>
                <Section title="Notices">
                    <Notice tone="success">Your password has been changed.</Notice>
                    <Notice tone="danger">This reset link is invalid or has expired.</Notice>
                </Section>
                <Section title="Steps">
                    <Steps
                        label="Admission progress"
                        steps={['Student', 'Documents', 'Guardian', 'Class']}
                        current={1}
                    />
                </Section>
                <Section title="Accordion">
                    <Accordion
                        name="faq"
                        items={[
                            { title: 'When does the term start?', content: 'Example answer.' },
                            { title: 'How do I visit the school?', content: 'Example answer.' },
                        ]}
                    />
                </Section>
                <Section title="Drawer">
                    <div>
                        <Drawer trigger="Open menu" title="Menu">
                            <a href="#example" className="font-semibold underline underline-offset-4">
                                Example link
                            </a>
                        </Drawer>
                    </div>
                </Section>
            </div>
        </main>
    );
}

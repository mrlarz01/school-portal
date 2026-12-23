import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { Accordion } from './accordion';
import { ImageCredit, Photo, Testimonials } from './content';
import { Button } from './button';
import { PasswordField, SelectField, TextField } from './field';
import { Steps } from './steps';
import { accessText } from './staff-access';

it('button: submits only when asked to', () => {
    render(
        <>
            <Button>Plain</Button>
            <Button type="submit">Save</Button>
        </>,
    );
    expect(screen.getByRole('button', { name: 'Plain' })).toHaveAttribute('type', 'button');
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('type', 'submit');
});

it('button: a busy button ignores presses, says so, and keeps focus', async () => {
    const onClick = vi.fn();
    render(
        <Button busy onClick={onClick}>
            Save
        </Button>,
    );
    const button = screen.getByRole('button', { name: 'Save' });
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(button).toHaveFocus();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(onClick).not.toHaveBeenCalled();
});

it('button: a busy submit button does not submit twice', async () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    render(
        <form onSubmit={onSubmit}>
            <Button type="submit" busy>
                Save
            </Button>
        </form>,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(onSubmit).not.toHaveBeenCalled();
});

it('text field: has a real label and marks optional fields', () => {
    render(<TextField label="Recent school" name="school" optional />);
    expect(screen.getByLabelText(/Recent school/)).not.toBeRequired();
    expect(screen.getByText('(optional)')).toBeInTheDocument();
});

it('text field: ties the hint and the error to the input', () => {
    render(
        <TextField label="Email" name="email" hint="We send the link here." error="Enter a valid email." />,
    );
    const input = screen.getByLabelText('Email');
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription('We send the link here. Enter a valid email.');
});

it('text field: is not invalid without an error', () => {
    render(<TextField label="Email" name="email" />);
    expect(screen.getByLabelText('Email')).toBeValid();
});

it('password field: shows and hides the password by keyboard', async () => {
    render(<PasswordField label="Password" name="password" />);
    const input = screen.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');

    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(input).toHaveAttribute('type', 'text');

    await userEvent.keyboard('{Enter}');
    expect(input).toHaveAttribute('type', 'password');
});

it('select field: starts on a prompt that cannot be submitted as a value', async () => {
    const options = [{ value: '1', label: 'Main Branch' }];
    render(
        <SelectField
            label="Branch"
            name="branch"
            prompt="Choose a branch"
            options={options}
            error="Choose a branch."
        />,
    );
    const select = screen.getByLabelText('Branch');
    expect(select).toHaveValue('');
    expect(select).toBeInvalid();
    await userEvent.selectOptions(select, 'Main Branch');
    expect(select).toHaveValue('1');
});

it('accordion: only one item is open at a time', () => {
    const items = [
        { title: 'First', content: 'One' },
        { title: 'Second', content: 'Two' },
    ];
    const { container } = render(<Accordion name="faq" items={items} />);
    const details = [...container.querySelectorAll('details')];
    expect(details.map((item) => item.name)).toEqual(['faq', 'faq']);
    expect(details[0]?.open).toBe(false);
});

it('steps: names the current step and says which are done', () => {
    render(<Steps label="Admission progress" steps={['Student', 'Guardian', 'Class']} current={1} />);
    const items = screen.getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('Student (done)');
    expect(items[1]).toHaveAttribute('aria-current', 'step');
    expect(items[2]).not.toHaveAttribute('aria-current');
});

it('text field: the label inside a filled field is a real label', () => {
    render(<TextField label="Email" name="email" icon="email" filled error="Enter your email." />);
    const input = screen.getByLabelText('Email');
    expect(screen.getAllByText('Email')).toHaveLength(1);
    expect(input).toHaveAccessibleDescription('Enter your email.');
});

const quotes = [
    { quote: 'First quote', name: 'Ada Example', relation: 'Parent', rating: '5' },
    { quote: 'Second quote', name: 'Grace Example', relation: 'Parent', rating: '4' },
];

it('testimonials: shows one quote, chosen by arrow or by name', async () => {
    render(<Testimonials items={quotes} />);
    expect(screen.getByText('First quote')).toBeVisible();
    expect(screen.getByText('Second quote')).not.toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Next quote' }));
    expect(screen.getByText('Second quote')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Grace Example' })).toHaveAttribute('aria-pressed', 'true');

    // Past the last one, it starts again.
    await userEvent.click(screen.getByRole('button', { name: 'Next quote' }));
    expect(screen.getByText('First quote')).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Previous quote' }));
    expect(screen.getByText('Second quote')).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Ada Example' }));
    expect(screen.getByText('First quote')).toBeVisible();
});

it('testimonials: claims a rating only when there is one', () => {
    const { rerender } = render(<Testimonials items={quotes} />);
    expect(screen.getByText('4.5')).toBeInTheDocument();
    expect(screen.getByText(/from 2 families/)).toBeInTheDocument();

    rerender(<Testimonials items={quotes.map((item) => ({ ...item, rating: undefined }))} />);
    expect(screen.queryByText(/from \d/)).toBeNull();
    expect(screen.queryByRole('img')).toBeNull();
});

it('testimonials: one quote needs no controls', () => {
    render(<Testimonials items={quotes.slice(0, 1)} />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText(/from 1 family/)).toBeInTheDocument();
});

it('photo: a missing file becomes a panel with its caption', () => {
    render(<Photo src="/images/hall.jpg" alt="The school hall" />);
    fireEvent.error(screen.getByRole('img', { name: 'The school hall' }));

    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.getByText('The school hall')).toBeInTheDocument();
});

it("image credit: shown with the example images, gone with a school's own", () => {
    const { rerender } = render(<ImageCredit images={[null, '/images/example/library.webp']} />);
    expect(screen.getByRole('link', { name: 'Magnific' })).toBeInTheDocument();

    rerender(<ImageCredit images={[null, '/images/hall.jpg']} />);
    expect(screen.queryByRole('link')).toBeNull();
});

it('access text leaves out what another permission already includes', () => {
    expect(accessText([])).toBe('No access');
    expect(accessText(['admissions.view', 'students.view'])).toBe('See applications, See students');
    expect(accessText(['admissions.view', 'admissions.decide', 'students.view'])).toBe(
        'Accept or decline applications, See students',
    );
    expect(accessText(['admissions.view', 'students.view', 'students.edit', 'staff.manage'])).toBe(
        'Create student records, Manage staff',
    );
});

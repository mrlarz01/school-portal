import { calendarDate } from './dates';
import { initials } from './testimonials';
import { describe, expect, it } from 'vitest';
import { checkStep, emptyApplication, newSubmissionKey, stepOf } from './admission';
import { checkEnquiry, enquiryText, mailtoLink, whatsappLink } from './enquiry';

const pattern = '^[0-9]{11}$';
const complete = {
    ...emptyApplication(),
    student_name: 'Ada Example',
    date_of_birth: '2018-03-14',
    gender: 'female',
    address: '1 Example Road',
    guardian_name: 'Grace Example',
    guardian_email: 'grace@example.com',
    guardian_phone: '0803 123 4567',
    branch_id: '1',
    class_id: '2',
};

describe('admission steps', () => {
    it('gives each opened form its own key, in the form the server accepts', () => {
        expect(newSubmissionKey()).toMatch(/^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/);
        expect(newSubmissionKey()).not.toBe(newSubmissionKey());
    });

    it('accepts a complete application on every step', () => {
        expect([0, 1, 2, 3].map((step) => checkStep(step, complete, pattern))).toEqual([{}, {}, {}, {}]);
    });

    it('checks only the fields of the step', () => {
        const empty = emptyApplication();
        expect(Object.keys(checkStep(0, empty, pattern))).toEqual([
            'student_name',
            'date_of_birth',
            'gender',
        ]);
        expect(Object.keys(checkStep(1, empty, pattern))).toEqual(['address']);
        expect(Object.keys(checkStep(2, empty, pattern))).toEqual([
            'guardian_name',
            'guardian_email',
            'guardian_phone',
        ]);
        expect(Object.keys(checkStep(3, empty, pattern))).toEqual(['branch_id', 'class_id']);
    });

    it.each([
        [0, 'student_name', '   '],
        [0, 'student_email', 'ada@'],
        [0, 'student_phone', '12'],
        [0, 'date_of_birth', '2999-01-01'],
        [1, 'student_identity', '123'],
        [2, 'guardian_phone', '12'],
        [2, 'guardian_identity', '123'],
    ])('step %i refuses %s of "%s"', (step, field, value) => {
        expect(checkStep(step, { ...complete, [field]: value }, pattern)).toHaveProperty(field);
    });

    it('ignores spaces and hyphens in identity numbers', () => {
        expect(checkStep(1, { ...complete, student_identity: '1234-5678 901' }, pattern)).toEqual({});
    });

    it('finds the step of a problem the server reports', () => {
        expect(stepOf({ class_id: 'x', guardian_phone: 'x' })).toBe(2);
        expect(stepOf({ form: 'x' })).toBeNull();
    });
});

describe('enquiry', () => {
    const enquiry = { name: 'Grace & Co', phone: '0803 123 4567', class_name: '', message: '' };

    it('gives each missing field its own message', () => {
        expect(Object.keys(checkEnquiry({ ...enquiry, name: ' ', phone: '12' }))).toEqual(['name', 'phone']);
        expect(checkEnquiry(enquiry)).toEqual({});
    });

    it('leaves out what was not filled in', () => {
        expect(enquiryText(enquiry)).toBe('Name: Grace & Co\nPhone: 0803 123 4567');
        expect(enquiryText({ ...enquiry, class_name: 'Grade 1', message: 'Hello' })).toBe(
            'Name: Grace & Co\nPhone: 0803 123 4567\nClass: Grade 1\n\nHello',
        );
    });

    it('escapes the message inside links', () => {
        expect(whatsappLink('+447700900123', 'A & B\nC')).toBe(
            'https://wa.me/447700900123?text=A%20%26%20B%0AC',
        );
        expect(mailtoLink('office@example.com', 'Hi?', 'A & B')).toBe(
            'mailto:office@example.com?subject=Hi%3F&body=A%20%26%20B',
        );
    });
});

it('initials: first letter of the first and last word', () => {
    expect(initials('Ada Example')).toBe('AE');
    expect(initials('ada b. example')).toBe('AE');
    expect(initials('Ada')).toBe('A');
    expect(initials('Ọlá Ńkẹ́m')).toBe('ỌŃ');
    expect(initials('  ')).toBe('');
});

it('calendar date: never moves to the day before in western time zones', () => {
    expect(calendarDate('2020-03-14')).toBe('14 Mar 2020');
});

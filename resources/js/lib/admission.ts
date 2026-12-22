import { isBlank, isEmail, isPhone } from './checks';

/** One key per opened form, so a double press saves one application. */
export const newSubmissionKey = () =>
    Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0'))
        .join('')
        .replace(/^(.{8})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4-');

export const emptyApplication = () => ({
    submission_key: newSubmissionKey(),
    student_name: '',
    student_email: '',
    student_phone: '',
    date_of_birth: '',
    gender: '',
    student_identity: '',
    birth_record: '',
    recent_school: '',
    address: '',
    guardian_name: '',
    guardian_email: '',
    guardian_phone: '',
    guardian_identity: '',
    branch_id: '',
    class_id: '',
});

export type Application = ReturnType<typeof emptyApplication>;
export type Field = keyof Application;
export type Errors = Partial<Record<Field, string>>;

export const steps: { name: string; heading: string; fields: Field[] }[] = [
    {
        name: 'Student',
        heading: 'About the student',
        fields: ['student_name', 'date_of_birth', 'gender', 'student_email', 'student_phone'],
    },
    {
        name: 'Records',
        heading: 'Records and address',
        fields: ['address', 'student_identity', 'birth_record', 'recent_school'],
    },
    {
        name: 'Guardian',
        heading: 'Parent or guardian',
        fields: ['guardian_name', 'guardian_email', 'guardian_phone', 'guardian_identity'],
    },
    { name: 'Class', heading: 'Branch and class', fields: ['branch_id', 'class_id'] },
];

/** Same wording as App\Http\Requests\AdmissionRequest. */
const required: Errors = {
    student_name: "Enter the student's full name.",
    date_of_birth: "Enter the student's date of birth.",
    gender: 'Choose a gender.',
    address: 'Enter the home address.',
    guardian_name: "Enter the guardian's full name.",
    guardian_email: "Enter the guardian's email.",
    guardian_phone: "Enter the guardian's phone number.",
    branch_id: 'Choose a branch.',
    class_id: 'Choose a class.',
};

export const isRequired = (field: Field) => field in required;

function problem(field: Field, value: string, identityPattern: string): string | undefined {
    if (isBlank(value)) return required[field];

    switch (field) {
        case 'student_email':
        case 'guardian_email':
            return isEmail(value) ? undefined : 'Enter a valid email, such as name@example.com.';
        case 'student_phone':
        case 'guardian_phone':
            return isPhone(value) ? undefined : 'Enter a complete phone number.';
        case 'student_identity':
        case 'guardian_identity':
            return new RegExp(identityPattern).test(value.replace(/[\s-]+/g, '').toUpperCase())
                ? undefined
                : 'Check this number. It does not match the format above.';
        case 'date_of_birth':
            return value > '1950-01-01' && value < new Date().toISOString().slice(0, 10)
                ? undefined
                : 'Enter a real date of birth, before today.';
    }
}

export function checkStep(step: number, data: Application, identityPattern: string): Errors {
    const errors: Errors = {};

    for (const field of steps[step]?.fields ?? []) {
        const message = problem(field, data[field], identityPattern);
        if (message) errors[field] = message;
    }

    return errors;
}

/** The first step that holds a problem, or null if none does. */
export function stepOf(errors: Record<string, string>): number | null {
    const index = steps.findIndex((step) => step.fields.some((field) => field in errors));

    return index === -1 ? null : index;
}

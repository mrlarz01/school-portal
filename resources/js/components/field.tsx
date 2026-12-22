import {
    useId,
    useState,
    type InputHTMLAttributes,
    type ReactNode,
    type SelectHTMLAttributes,
    type TextareaHTMLAttributes,
} from 'react';

type Shared = {
    label: string;
    name: string;
    hint?: string;
    error?: string;
    optional?: boolean;
};

const control =
    'block min-h-12 w-full rounded-control border border-control bg-surface px-4 text-ink aria-invalid:border-danger disabled:bg-canvas disabled:text-muted';

function useField({ hint, error }: Pick<Shared, 'hint' | 'error'>) {
    const id = useId();
    const hintId = hint ? `${id}-hint` : undefined;
    const errorId = error ? `${id}-error` : undefined;

    return {
        hintId,
        errorId,
        inputProps: {
            id,
            'aria-invalid': error ? true : undefined,
            'aria-describedby': [hintId, errorId].filter(Boolean).join(' ') || undefined,
        },
    };
}

type FrameProps = Omit<Shared, 'name'> & {
    id: string;
    hintId?: string;
    errorId?: string;
    children: ReactNode;
};

function Frame({ id, label, hint, error, optional, hintId, errorId, children }: FrameProps) {
    return (
        <div className="grid gap-2">
            <div>
                <label htmlFor={id} className="text-sm font-semibold">
                    {label}
                </label>
                {optional && <span className="text-sm text-muted"> (optional)</span>}
            </div>
            {hint && (
                <p id={hintId} className="text-sm text-muted">
                    {hint}
                </p>
            )}
            {children}
            {error && (
                <p id={errorId} className="text-sm font-medium text-danger">
                    {error}
                </p>
            )}
        </div>
    );
}

type TextFieldProps = Shared & Omit<InputHTMLAttributes<HTMLInputElement>, 'name' | 'id' | 'className'>;

export function TextField({ label, hint, error, optional, ...input }: TextFieldProps) {
    const { inputProps, ...ids } = useField({ hint, error });

    return (
        <Frame id={inputProps.id} {...{ label, hint, error, optional }} {...ids}>
            <input {...input} {...inputProps} className={control} />
        </Frame>
    );
}

export function PasswordField({ label, hint, error, optional, ...input }: Omit<TextFieldProps, 'type'>) {
    const { inputProps, ...ids } = useField({ hint, error });
    const [visible, setVisible] = useState(false);

    return (
        <Frame id={inputProps.id} {...{ label, hint, error, optional }} {...ids}>
            <div className="relative">
                <input
                    {...input}
                    {...inputProps}
                    type={visible ? 'text' : 'password'}
                    className={`${control} pr-20`}
                />
                <button
                    type="button"
                    onClick={() => setVisible(!visible)}
                    aria-label={visible ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-1 right-1 min-w-16 rounded-control px-3 text-sm font-semibold text-brand-dark hover:bg-brand-tint"
                >
                    {visible ? 'Hide' : 'Show'}
                </button>
            </div>
        </Frame>
    );
}

type TextAreaFieldProps = Shared &
    Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'name' | 'id' | 'className'>;

export function TextAreaField({ label, hint, error, optional, ...textarea }: TextAreaFieldProps) {
    const { inputProps, ...ids } = useField({ hint, error });

    return (
        <Frame id={inputProps.id} {...{ label, hint, error, optional }} {...ids}>
            <textarea {...textarea} {...inputProps} className={`${control} py-3`} />
        </Frame>
    );
}

type SelectFieldProps = Shared &
    Omit<SelectHTMLAttributes<HTMLSelectElement>, 'name' | 'id' | 'className' | 'children'> & {
        prompt: string;
        options: { value: string; label: string }[];
    };

export function SelectField({ label, hint, error, optional, prompt, options, ...select }: SelectFieldProps) {
    const { inputProps, ...ids } = useField({ hint, error });

    return (
        <Frame id={inputProps.id} {...{ label, hint, error, optional }} {...ids}>
            <select {...select} {...inputProps} className={`${control} select-arrow pr-12`}>
                <option value="">{prompt}</option>
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
        </Frame>
    );
}

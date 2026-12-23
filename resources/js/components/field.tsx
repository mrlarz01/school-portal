import {
    useId,
    useState,
    type InputHTMLAttributes,
    type ReactNode,
    type SelectHTMLAttributes,
    type TextareaHTMLAttributes,
} from 'react';
import { Icon, type IconName } from './icon';

type Shared = {
    label: string;
    name: string;
    hint?: string;
    error?: string;
    optional?: boolean;
    icon?: IconName;
    /** Takes the full width of a two-column form. */
    wide?: boolean;
};

const control =
    'block min-h-13 w-full rounded-control border-2 border-control bg-surface px-4 text-input text-ink placeholder:text-muted focus:border-brand aria-invalid:border-danger disabled:bg-field disabled:text-muted';

/* The label sits inside: over the empty field, and above the answer once there is one. */
const filledControl =
    'peer block h-13 w-full rounded-control border border-transparent bg-field px-4 pt-5 pb-1 text-input text-ink aria-invalid:border-danger aria-invalid:bg-danger-tint';
const filledLabel =
    'pointer-events-none absolute top-1.5 left-4 origin-left text-xs text-muted transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-input peer-autofill:top-1.5 peer-autofill:text-xs peer-focus:top-1.5 peer-focus:text-xs';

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
    /** The label is drawn inside the field, so not again above it. */
    filled?: boolean;
    children: ReactNode;
};

function Frame({
    id,
    label,
    hint,
    error,
    optional,
    icon,
    wide,
    hintId,
    errorId,
    filled,
    children,
}: FrameProps) {
    return (
        <div className={`grid content-start gap-1.5 ${wide ? 'sm:col-span-2' : ''}`}>
            {!filled && (
                <div>
                    <label htmlFor={id} className="text-sm font-semibold">
                        {label}
                    </label>
                    {optional && <span className="text-sm text-muted"> (optional)</span>}
                </div>
            )}
            <div className="relative">
                {children}
                {icon && (
                    <Icon
                        name={icon}
                        className="pointer-events-none absolute top-4 left-4 size-5 text-muted"
                    />
                )}
            </div>
            {hint && (
                <p id={hintId} className="text-sm text-muted">
                    {hint}
                </p>
            )}
            {error && (
                <p id={errorId} className="text-sm font-medium text-danger">
                    {error}
                </p>
            )}
        </div>
    );
}

type TextFieldProps = Shared &
    Omit<InputHTMLAttributes<HTMLInputElement>, 'name' | 'id' | 'className'> & {
        /** Grey, with the label inside. For the short account forms. */
        filled?: boolean;
    };

function Input({
    label,
    icon,
    filled,
    room = '',
    ...input
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'className'> &
    Pick<TextFieldProps, 'label' | 'icon' | 'filled'> & { room?: string }) {
    const indent = icon ? 'pl-12' : '';

    if (!filled) return <input {...input} className={`${control} ${indent} ${room}`} />;

    return (
        <>
            {/* The blank placeholder is how the label knows that the field is empty. */}
            <input {...input} placeholder=" " className={`${filledControl} ${indent} ${room}`} />
            <label htmlFor={input.id} className={`${filledLabel} ${icon ? 'left-12' : ''}`}>
                {label}
            </label>
        </>
    );
}

export function TextField({ label, hint, error, optional, icon, wide, filled, ...input }: TextFieldProps) {
    const { inputProps, ...ids } = useField({ hint, error });

    return (
        <Frame id={inputProps.id} {...{ label, hint, error, optional, icon, wide, filled }} {...ids}>
            <Input {...input} {...inputProps} {...{ label, icon, filled }} />
        </Frame>
    );
}

export function PasswordField({
    label,
    hint,
    error,
    optional,
    icon,
    wide,
    filled,
    ...input
}: Omit<TextFieldProps, 'type'>) {
    const { inputProps, ...ids } = useField({ hint, error });
    const [visible, setVisible] = useState(false);

    return (
        <Frame id={inputProps.id} {...{ label, hint, error, optional, icon, wide, filled }} {...ids}>
            <Input
                {...input}
                {...inputProps}
                {...{ label, icon, filled }}
                type={visible ? 'text' : 'password'}
                room="pr-20"
            />
            <button
                type="button"
                onClick={() => setVisible(!visible)}
                aria-label={visible ? 'Hide password' : 'Show password'}
                className="absolute inset-y-1 right-1 min-w-16 rounded-control px-3 text-xs font-bold tracking-wide text-brand-dark uppercase hover:bg-brand-tint"
            >
                {visible ? 'Hide' : 'Show'}
            </button>
        </Frame>
    );
}

type TextAreaFieldProps = Shared &
    Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'name' | 'id' | 'className'>;

export function TextAreaField({ label, hint, error, optional, icon, wide, ...textarea }: TextAreaFieldProps) {
    const { inputProps, ...ids } = useField({ hint, error });

    return (
        <Frame id={inputProps.id} {...{ label, hint, error, optional, icon, wide }} {...ids}>
            <textarea {...textarea} {...inputProps} className={`${control} py-3 ${icon ? 'pl-12' : ''}`} />
        </Frame>
    );
}

type SelectFieldProps = Shared &
    Omit<SelectHTMLAttributes<HTMLSelectElement>, 'name' | 'id' | 'className' | 'children'> & {
        prompt: string;
        options: { value: string; label: string }[];
    };

export function SelectField({
    label,
    hint,
    error,
    optional,
    icon,
    wide,
    prompt,
    options,
    ...select
}: SelectFieldProps) {
    const { inputProps, ...ids } = useField({ hint, error });

    return (
        <Frame id={inputProps.id} {...{ label, hint, error, optional, icon, wide }} {...ids}>
            <select
                {...select}
                {...inputProps}
                className={`${control} select-arrow pr-12 ${icon ? 'pl-12' : ''}`}
            >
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

type CheckboxGroupProps<Value extends string | number> = {
    label: string;
    hint?: string;
    error?: string;
    options: { value: Value; label: string; hint?: string }[];
    value: Value[];
    onChange: (value: Value[]) => void;
};

export function CheckboxGroup<Value extends string | number>({
    label,
    hint,
    error,
    options,
    value,
    onChange,
}: CheckboxGroupProps<Value>) {
    const { inputProps, hintId, errorId } = useField({ hint, error });

    return (
        <fieldset aria-describedby={inputProps['aria-describedby']} className="min-w-0">
            <legend className="text-sm font-semibold">{label}</legend>
            {hint && (
                <p id={hintId} className="mt-0.5 text-sm text-muted">
                    {hint}
                </p>
            )}
            <div className="mt-1.5 grid">
                {options.map((option) => (
                    <div key={option.value}>
                        <label className="flex min-h-11 items-center gap-3">
                            <input
                                type="checkbox"
                                className="size-5 shrink-0 accent-brand"
                                aria-invalid={inputProps['aria-invalid']}
                                aria-describedby={option.hint && `${inputProps.id}-${option.value}`}
                                checked={value.includes(option.value)}
                                onChange={(event) =>
                                    onChange(
                                        event.target.checked
                                            ? [...value, option.value]
                                            : value.filter((each) => each !== option.value),
                                    )
                                }
                            />
                            {option.label}
                        </label>
                        {option.hint && (
                            <p
                                id={`${inputProps.id}-${option.value}`}
                                className="-mt-2 mb-2 pl-8 text-sm text-muted"
                            >
                                {option.hint}
                            </p>
                        )}
                    </div>
                ))}
            </div>
            {error && (
                <p id={errorId} className="mt-1 text-sm font-medium text-danger">
                    {error}
                </p>
            )}
        </fieldset>
    );
}

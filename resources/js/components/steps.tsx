type Props = {
    label: string;
    steps: string[];
    /** Zero-based position of the step being worked on. */
    current: number;
};

export function Steps({ label, steps, current }: Props) {
    return (
        <ol aria-label={label} className="grid gap-3 sm:auto-cols-fr sm:grid-flow-col">
            {steps.map((step, index) => {
                const done = index < current;
                const active = index === current;

                return (
                    <li
                        key={step}
                        aria-current={active ? 'step' : undefined}
                        className={`border-l-4 py-1 pl-3 text-sm sm:border-t-4 sm:border-l-0 sm:pt-3 sm:pl-0 ${
                            done || active ? 'border-brand' : 'border-line'
                        } ${active ? 'font-bold' : 'text-muted'}`}
                    >
                        {step}
                        {done && ' (done)'}
                    </li>
                );
            })}
        </ol>
    );
}

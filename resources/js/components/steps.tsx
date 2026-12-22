import { Icon } from './icon';

type Props = {
    label: string;
    steps: string[];
    /** Zero-based position of the step being worked on. */
    current: number;
};

export function Steps({ label, steps, current }: Props) {
    return (
        <ol aria-label={label} className="grid auto-cols-fr grid-flow-col">
            {steps.map((step, index) => {
                const done = index < current;
                const active = index === current;
                const reached = done || active;

                return (
                    <li
                        key={step}
                        aria-current={active ? 'step' : undefined}
                        className={`relative grid justify-items-center gap-2 text-center text-xs font-semibold before:absolute before:top-6 before:right-[calc(50%+1.5rem)] before:h-0.5 before:w-[calc(100%-3rem)] first:before:hidden ${
                            reached ? 'text-brand-dark before:bg-brand' : 'text-muted before:bg-control'
                        }`}
                    >
                        <span
                            aria-hidden="true"
                            className={`relative grid size-12 place-content-center rounded-full text-lg font-bold ${
                                reached
                                    ? 'bg-linear-135 from-brand to-brand-dark text-white shadow-brand'
                                    : 'bg-control text-muted'
                            }`}
                        >
                            {done ? <Icon name="check" className="size-6" /> : index + 1}
                        </span>
                        <span>
                            {step}
                            {done && <span className="sr-only"> (done)</span>}
                        </span>
                    </li>
                );
            })}
        </ol>
    );
}

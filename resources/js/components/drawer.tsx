import { useId, useRef, type ReactNode } from 'react';
import { Button } from './button';

type Props = { trigger: string; title: string; children: ReactNode };

/**
 * A side panel. The native dialog element traps focus, closes on Escape and
 * returns focus to the trigger, so none of that is written by hand.
 */
export function Drawer({ trigger, title, children }: Props) {
    const dialog = useRef<HTMLDialogElement>(null);
    const titleId = useId();

    return (
        <>
            <Button variant="secondary" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
                {trigger}
            </Button>
            <dialog
                ref={dialog}
                aria-labelledby={titleId}
                onClick={(event) => {
                    const target = event.target as HTMLElement;
                    // The backdrop, or a link inside: either way the visitor is done here.
                    if (target === event.currentTarget || target.closest('a')) dialog.current?.close();
                }}
                className="m-0 ml-auto h-dvh max-h-none w-80 max-w-[85vw] bg-surface p-0 text-ink backdrop:bg-ink/50"
            >
                <div className="grid min-h-full content-start gap-6 p-6">
                    <div className="flex items-center justify-between gap-4">
                        <h2 id={titleId} className="text-lg font-bold">
                            {title}
                        </h2>
                        <Button variant="secondary" onClick={() => dialog.current?.close()}>
                            Close
                        </Button>
                    </div>
                    {children}
                </div>
            </dialog>
        </>
    );
}

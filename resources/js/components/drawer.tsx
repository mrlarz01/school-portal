import { useId, useRef, type ReactNode } from 'react';
import { Icon } from './icon';

type Props = { trigger: string; title: string; children: ReactNode };

const round =
    'grid size-11 shrink-0 place-content-center rounded-full border border-control bg-surface text-ink hover:bg-canvas';

/**
 * A side panel. The native dialog element traps focus, closes on Escape and
 * returns focus to the trigger, so none of that is written by hand.
 */
export function Drawer({ trigger, title, children }: Props) {
    const dialog = useRef<HTMLDialogElement>(null);
    const titleId = useId();

    return (
        <>
            <button
                type="button"
                aria-label={trigger}
                aria-haspopup="dialog"
                onClick={() => dialog.current?.showModal()}
                className={round}
            >
                <Icon name="menu" className="size-6" />
            </button>
            <dialog
                ref={dialog}
                aria-labelledby={titleId}
                onClick={(event) => {
                    const target = event.target as HTMLElement;
                    // The backdrop, or a link inside: either way the visitor is done here.
                    if (target === event.currentTarget || target.closest('a')) dialog.current?.close();
                }}
                className="m-0 ml-auto h-dvh max-h-none w-86 max-w-[88vw] bg-surface p-0 text-ink backdrop:bg-ink/50 backdrop:backdrop-blur-xs"
            >
                <div className="flex min-h-full flex-col gap-4 p-5.5">
                    <div className="flex items-center justify-between gap-4">
                        <h2 id={titleId} className="text-lg font-bold">
                            {title}
                        </h2>
                        <button
                            type="button"
                            aria-label="Close"
                            onClick={() => dialog.current?.close()}
                            className={round}
                        >
                            <Icon name="close" />
                        </button>
                    </div>
                    {children}
                </div>
            </dialog>
        </>
    );
}

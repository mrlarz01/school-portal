export type ApplicationStatus = 'pending' | 'accepted' | 'declined';

export const statusNames: Record<ApplicationStatus, string> = {
    pending: 'Pending',
    accepted: 'Accepted',
    declined: 'Declined',
};

const tones: Record<ApplicationStatus, string> = {
    pending: 'border-control bg-field text-ink',
    accepted: 'border-success/30 bg-success-tint text-success',
    declined: 'border-danger/30 bg-danger-tint text-danger',
};

export function StatusBadge({ status }: { status: ApplicationStatus }) {
    return (
        <span
            className={`inline-block rounded-full border px-3 py-1 text-xs font-bold whitespace-nowrap ${tones[status]}`}
        >
            {statusNames[status]}
        </span>
    );
}

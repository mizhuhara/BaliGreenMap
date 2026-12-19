import {
    LOCATION_STATUS_LABEL,
    REPORT_STATUS_LABEL,
    SUBMISSION_STATUS_LABEL,
    type LocationStatus,
    type ReportStatus,
    type SubmissionStatus,
} from '../types';

export function LocationStatusBadge({ status }: { status: LocationStatus }) {
    const styles: Record<LocationStatus, string> = {
        active: 'bg-forest-100 text-forest-900 border-forest-600/20',
        inactive: 'bg-neutral-100 text-neutral-700 border-neutral-300',
        temporarily_closed: 'bg-earth-100 text-earth-600 border-earth-600/20',
    };

    return (
        <span
            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${styles[status]}`}
        >
            {LOCATION_STATUS_LABEL[status] ?? status}
        </span>
    );
}

export function SubmissionStatusBadge({ status }: { status: SubmissionStatus }) {
    const styles: Record<SubmissionStatus, string> = {
        pending: 'bg-amber-50 text-amber-800 border-amber-200',
        approved: 'bg-forest-100 text-forest-900 border-forest-600/20',
        rejected: 'bg-red-50 text-red-700 border-red-200',
    };

    return (
        <span
            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${styles[status]}`}
        >
            {SUBMISSION_STATUS_LABEL[status] ?? status}
        </span>
    );
}

export function ReportStatusBadge({ status }: { status: ReportStatus }) {
    const styles: Record<ReportStatus, string> = {
        pending: 'bg-amber-50 text-amber-800 border-amber-200',
        in_review: 'bg-sky-50 text-sky-800 border-sky-200',
        resolved: 'bg-forest-100 text-forest-900 border-forest-600/20',
        rejected: 'bg-red-50 text-red-700 border-red-200',
    };

    return (
        <span
            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${styles[status]}`}
        >
            {REPORT_STATUS_LABEL[status] ?? status}
        </span>
    );
}

export function DemoBadge() {
    return (
        <span className="inline-flex items-center rounded-md border border-earth-600/30 bg-earth-100 px-2 py-0.5 text-[10px] font-bold tracking-wide text-earth-600 uppercase">
            Data Demo
        </span>
    );
}

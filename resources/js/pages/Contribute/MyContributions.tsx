import { Head, Link } from '@inertiajs/react';
import { ReportStatusBadge, SubmissionStatusBadge } from '../../components/StatusBadge';
import { PublicLayout } from '../../layouts/PublicLayout';
import {
    formatShortDate,
    REPORT_TYPE_LABEL,
    type ReportStatus,
    type ReportType,
    type SubmissionStatus,
} from '../../types';

interface MySubmissionItem {
    id: number;
    tracking_code: string;
    name: string;
    category_name: string;
    regency_name: string;
    status: SubmissionStatus;
    admin_notes: string | null;
    approved_location_slug: string | null;
    created_at: string;
}

interface MyReportItem {
    id: number;
    tracking_code: string;
    location_name: string;
    location_slug: string | null;
    report_type: ReportType;
    status: ReportStatus;
    admin_notes: string | null;
    created_at: string;
}

interface Props {
    submissions: MySubmissionItem[];
    reports: MyReportItem[];
}

export default function MyContributions({ submissions, reports }: Props) {
    return (
        <PublicLayout>
            <Head title="Kontribusi Saya — Bali Green Map" />

            <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-ink">Riwayat Kontribusi Saya</h1>
                        <p className="mt-1 text-sm text-ink-muted">
                            Pantau seluruh usulan lokasi baru dan laporan informasi yang Anda kirimkan.
                        </p>
                    </div>
                    <Link
                        href="/contribute"
                        className="rounded-lg bg-forest-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-forest-800"
                    >
                        + Usulkan Lokasi Baru
                    </Link>
                </div>

                <section className="mt-8">
                    <h2 className="text-base font-bold text-ink">Usulan Lokasi ({submissions.length})</h2>
                    {submissions.length === 0 ? (
                        <div className="mt-3 rounded-xl border border-dashed border-line bg-surface p-8 text-center text-xs text-ink-muted">
                            Anda belum pernah mengirimkan usulan lokasi baru.
                        </div>
                    ) : (
                        <div className="mt-3 space-y-3">
                            {submissions.map((item) => (
                                <div key={item.id} className="rounded-xl border border-line bg-surface p-5">
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                            <p className="font-mono text-[11px] font-semibold text-ink-subtle">
                                                {item.tracking_code} · {formatShortDate(item.created_at)}
                                            </p>
                                            <h3 className="mt-1 text-sm font-bold text-ink">{item.name}</h3>
                                            <p className="text-xs text-ink-muted">
                                                {item.category_name} · {item.regency_name}
                                            </p>
                                        </div>
                                        <SubmissionStatusBadge status={item.status} />
                                    </div>
                                    {item.admin_notes ? (
                                        <p className="mt-3 rounded-lg bg-canvas px-3 py-2 text-xs text-ink-muted">
                                            Catatan admin: {item.admin_notes}
                                        </p>
                                    ) : null}
                                    {item.approved_location_slug ? (
                                        <Link
                                            href={`/locations/${item.approved_location_slug}`}
                                            className="mt-3 inline-block text-xs font-semibold text-forest-800 hover:underline"
                                        >
                                            Lihat Lokasi Terpublikasi →
                                        </Link>
                                    ) : null}
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                <section className="mt-10">
                    <h2 className="text-base font-bold text-ink">Laporan Informasi ({reports.length})</h2>
                    {reports.length === 0 ? (
                        <div className="mt-3 rounded-xl border border-dashed border-line bg-surface p-8 text-center text-xs text-ink-muted">
                            Anda belum pernah mengirimkan laporan perbaikan lokasi.
                        </div>
                    ) : (
                        <div className="mt-3 space-y-3">
                            {reports.map((item) => (
                                <div key={item.id} className="rounded-xl border border-line bg-surface p-5">
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                            <p className="font-mono text-[11px] font-semibold text-ink-subtle">
                                                {item.tracking_code} · {formatShortDate(item.created_at)}
                                            </p>
                                            <h3 className="mt-1 text-sm font-bold text-ink">{item.location_name}</h3>
                                            <p className="text-xs text-ink-muted">
                                                {REPORT_TYPE_LABEL[item.report_type] ?? item.report_type}
                                            </p>
                                        </div>
                                        <ReportStatusBadge status={item.status} />
                                    </div>
                                    {item.admin_notes ? (
                                        <p className="mt-3 rounded-lg bg-canvas px-3 py-2 text-xs text-ink-muted">
                                            Tindak lanjut admin: {item.admin_notes}
                                        </p>
                                    ) : null}
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </PublicLayout>
    );
}

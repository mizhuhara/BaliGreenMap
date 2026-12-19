import { Head, Link, router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import { ReportStatusBadge, SubmissionStatusBadge } from '../../components/StatusBadge';
import { PublicLayout } from '../../layouts/PublicLayout';
import {
    formatShortDate,
    REPORT_TYPE_LABEL,
    type ReportStatus,
    type ReportType,
    type SubmissionStatus,
} from '../../types';

interface TrackedSubmission {
    kind: 'submission';
    tracking_code: string;
    name: string;
    category_name: string;
    regency_name: string;
    status: SubmissionStatus;
    admin_notes: string | null;
    approved_location_slug: string | null;
    created_at: string;
    reviewed_at: string | null;
}

interface TrackedReport {
    kind: 'report';
    tracking_code: string;
    location_name: string;
    location_slug: string | null;
    report_type: ReportType;
    status: ReportStatus;
    admin_notes: string | null;
    created_at: string;
    handled_at: string | null;
}

interface TrackProps {
    code: string | null;
    submission: TrackedSubmission | null;
    report: TrackedReport | null;
}

export default function Track({ code, submission, report }: TrackProps) {
    const [inputCode, setInputCode] = useState(code ?? '');

    function handleSearch(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const cleaned = inputCode.trim().toUpperCase();
        router.get(cleaned ? `/track?code=${encodeURIComponent(cleaned)}` : '/track');
    }

    return (
        <PublicLayout>
            <Head title="Cek Status Usulan & Laporan — Bali Green Map" />

            <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
                <div className="text-center">
                    <span className="inline-block rounded-md bg-forest-100 px-2.5 py-1 text-xs font-semibold text-forest-900">
                        Pelacakan Transparan
                    </span>
                    <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                        Cek Status Usulan &amp; Laporan
                    </h1>
                    <p className="mt-2 text-sm text-ink-muted">
                        Masukkan Kode Lacak unik yang Anda terima saat mengirim usulan lokasi (awalan{' '}
                        <span className="font-mono font-semibold text-ink">BGM-</span>) atau laporan (awalan{' '}
                        <span className="font-mono font-semibold text-ink">RPT-</span>).
                    </p>
                </div>

                <form onSubmit={handleSearch} className="mt-8 flex flex-col gap-2 sm:flex-row">
                    <input
                        type="text"
                        value={inputCode}
                        onChange={(e) => setInputCode(e.target.value)}
                        placeholder="Contoh: BGM-A1B2C3D4"
                        className="flex-1 rounded-lg border border-line bg-surface px-4 py-3 font-mono text-sm uppercase focus:border-forest-700 focus:ring-2 focus:ring-forest-700/20 focus:outline-none"
                    />
                    <button
                        type="submit"
                        className="rounded-lg bg-forest-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-forest-800"
                    >
                        Cek Status
                    </button>
                </form>

                <div className="mt-8">
                    {submission ? (
                        <div className="rounded-xl border border-line bg-surface p-6 shadow-xs">
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                                <div>
                                    <p className="text-[11px] font-medium text-ink-subtle">Usulan Lokasi Baru</p>
                                    <p className="mt-0.5 font-mono text-sm font-bold text-ink">
                                        {submission.tracking_code}
                                    </p>
                                </div>
                                <SubmissionStatusBadge status={submission.status} />
                            </div>

                            <h2 className="mt-4 text-lg font-bold text-ink">{submission.name}</h2>
                            <p className="mt-1 text-xs text-ink-muted">
                                {submission.category_name} · {submission.regency_name}
                            </p>

                            <dl className="mt-5 grid grid-cols-1 gap-4 rounded-lg bg-canvas p-4 text-xs sm:grid-cols-2">
                                <div>
                                    <dt className="text-ink-subtle">Tanggal Dikirim</dt>
                                    <dd className="mt-0.5 font-semibold text-ink">
                                        {formatShortDate(submission.created_at)}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-ink-subtle">Tanggal Diverifikasi</dt>
                                    <dd className="mt-0.5 font-semibold text-ink">
                                        {formatShortDate(submission.reviewed_at)}
                                    </dd>
                                </div>
                            </dl>

                            {submission.admin_notes ? (
                                <div className="mt-4 rounded-lg border border-line bg-forest-50 p-4 text-xs">
                                    <p className="font-semibold text-forest-900">Catatan Administrator</p>
                                    <p className="mt-1 text-ink-muted">{submission.admin_notes}</p>
                                </div>
                            ) : null}

                            {submission.approved_location_slug ? (
                                <div className="mt-5">
                                    <Link
                                        href={`/locations/${submission.approved_location_slug}`}
                                        className="inline-block rounded-lg bg-forest-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-forest-800"
                                    >
                                        Lihat Lokasi di Peta →
                                    </Link>
                                </div>
                            ) : null}
                        </div>
                    ) : report ? (
                        <div className="rounded-xl border border-line bg-surface p-6 shadow-xs">
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                                <div>
                                    <p className="text-[11px] font-medium text-ink-subtle">Laporan Informasi Lokasi</p>
                                    <p className="mt-0.5 font-mono text-sm font-bold text-ink">
                                        {report.tracking_code}
                                    </p>
                                </div>
                                <ReportStatusBadge status={report.status} />
                            </div>

                            <h2 className="mt-4 text-lg font-bold text-ink">{report.location_name}</h2>
                            <p className="mt-1 text-xs text-ink-muted">
                                Jenis laporan: {REPORT_TYPE_LABEL[report.report_type] ?? report.report_type}
                            </p>

                            <dl className="mt-5 grid grid-cols-1 gap-4 rounded-lg bg-canvas p-4 text-xs sm:grid-cols-2">
                                <div>
                                    <dt className="text-ink-subtle">Tanggal Laporan</dt>
                                    <dd className="mt-0.5 font-semibold text-ink">
                                        {formatShortDate(report.created_at)}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-ink-subtle">Terakhir Ditangani</dt>
                                    <dd className="mt-0.5 font-semibold text-ink">
                                        {formatShortDate(report.handled_at)}
                                    </dd>
                                </div>
                            </dl>

                            {report.admin_notes ? (
                                <div className="mt-4 rounded-lg border border-line bg-forest-50 p-4 text-xs">
                                    <p className="font-semibold text-forest-900">Catatan Tindak Lanjut</p>
                                    <p className="mt-1 text-ink-muted">{report.admin_notes}</p>
                                </div>
                            ) : null}

                            {report.location_slug ? (
                                <div className="mt-5">
                                    <Link
                                        href={`/locations/${report.location_slug}`}
                                        className="inline-block text-xs font-semibold text-forest-800 hover:underline"
                                    >
                                        Buka Detail Lokasi →
                                    </Link>
                                </div>
                            ) : null}
                        </div>
                    ) : code ? (
                        <div className="rounded-xl border border-dashed border-line bg-surface p-8 text-center">
                            <p className="text-sm font-semibold text-ink">
                                Kode <span className="font-mono">{code}</span> tidak ditemukan.
                            </p>
                            <p className="mt-1 text-xs text-ink-muted">
                                Pastikan penulisan kode sudah tepat tanpa spasi tambahan.
                            </p>
                        </div>
                    ) : null}
                </div>
            </div>
        </PublicLayout>
    );
}

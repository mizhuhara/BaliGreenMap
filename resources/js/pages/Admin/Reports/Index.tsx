import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { Pagination } from '../../../components/Pagination';
import { ReportStatusBadge } from '../../../components/StatusBadge';
import { AdminLayout } from '../../../layouts/AdminLayout';
import {
    formatShortDate,
    REPORT_STATUS_LABEL,
    REPORT_TYPE_LABEL,
    type Paginated,
    type ReportStatus,
    type ReportType,
} from '../../../types';

interface ReportRow {
    id: number;
    tracking_code: string;
    location_name: string;
    location_slug: string | null;
    reporter_name: string | null;
    report_type: ReportType;
    description: string;
    evidence_photo_url: string | null;
    status: ReportStatus;
    admin_notes: string | null;
    created_at: string;
}

interface Props {
    reports: Paginated<ReportRow>;
    filters: { status?: string | null };
}

export default function AdminReportsIndex({ reports, filters }: Props) {
    const currentStatus = filters.status ?? '';
    const [notesById, setNotesById] = useState<Record<number, string>>({});
    const [statusById, setStatusById] = useState<Record<number, ReportStatus>>({});

    function filterByStatus(status: string) {
        router.get('/admin/reports', status ? { status } : {}, { preserveState: true });
    }

    function updateReport(rep: ReportRow) {
        router.patch(`/admin/reports/${rep.id}`, {
            status: statusById[rep.id] ?? rep.status,
            admin_notes: notesById[rep.id] ?? rep.admin_notes ?? '',
        });
    }

    return (
        <AdminLayout
            title="Laporan Masyarakat"
            subtitle="Tindak lanjuti laporan ketidaksesuaian informasi fasilitas dari pengguna."
        >
            <Head title="Laporan Warga — Bali Green Map" />

            <div className="mb-4 flex flex-wrap gap-2">
                {[
                    { value: '', label: 'Semua' },
                    { value: 'pending', label: 'Menunggu' },
                    { value: 'in_review', label: 'Sedang diperiksa' },
                    { value: 'resolved', label: 'Selesai' },
                    { value: 'rejected', label: 'Ditolak' },
                ].map((tab) => (
                    <button
                        key={tab.value}
                        type="button"
                        onClick={() => filterByStatus(tab.value)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                            currentStatus === tab.value
                                ? 'border-forest-900 bg-forest-900 text-white'
                                : 'border-line bg-surface text-ink-muted hover:border-forest-700'
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="space-y-4">
                {reports.data.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-line bg-surface p-10 text-center text-xs text-ink-muted">
                        Tidak ada laporan masyarakat pada status ini.
                    </div>
                ) : (
                    reports.data.map((rep) => (
                        <div key={rep.id} className="rounded-xl border border-line bg-surface p-5">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <p className="font-mono text-[11px] font-semibold text-ink-subtle">
                                        {rep.tracking_code} · {formatShortDate(rep.created_at)}
                                    </p>
                                    <h2 className="mt-1 text-sm font-bold text-ink">
                                        {rep.location_slug ? (
                                            <Link
                                                href={`/admin/locations/${rep.location_slug}/edit`}
                                                className="hover:text-forest-800 hover:underline"
                                            >
                                                {rep.location_name}
                                            </Link>
                                        ) : (
                                            rep.location_name
                                        )}
                                    </h2>
                                    <p className="text-xs text-ink-muted">
                                        {REPORT_TYPE_LABEL[rep.report_type] ?? rep.report_type} · Pelapor:{' '}
                                        {rep.reporter_name || 'Anonim'}
                                    </p>
                                </div>
                                <ReportStatusBadge status={rep.status} />
                            </div>

                            <p className="mt-3 text-xs leading-relaxed text-ink">{rep.description}</p>

                            {rep.evidence_photo_url ? (
                                <a
                                    href={rep.evidence_photo_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="mt-2 inline-block text-xs font-semibold text-forest-800 hover:underline"
                                >
                                    Lihat Foto Bukti ↗
                                </a>
                            ) : null}

                            <div className="mt-4 grid grid-cols-1 gap-2 border-t border-line pt-4 sm:grid-cols-12">
                                <select
                                    value={statusById[rep.id] ?? rep.status}
                                    onChange={(e) =>
                                        setStatusById((prev) => ({
                                            ...prev,
                                            [rep.id]: e.target.value as ReportStatus,
                                        }))
                                    }
                                    className="rounded-lg border border-line px-2.5 py-2 text-xs sm:col-span-3"
                                >
                                    {(Object.keys(REPORT_STATUS_LABEL) as ReportStatus[]).map((key) => (
                                        <option key={key} value={key}>
                                            {REPORT_STATUS_LABEL[key]}
                                        </option>
                                    ))}
                                </select>
                                <input
                                    type="text"
                                    placeholder="Catatan tindak lanjut admin..."
                                    value={notesById[rep.id] ?? rep.admin_notes ?? ''}
                                    onChange={(e) => setNotesById((prev) => ({ ...prev, [rep.id]: e.target.value }))}
                                    className="rounded-lg border border-line px-3 py-2 text-xs sm:col-span-7"
                                />
                                <button
                                    type="button"
                                    onClick={() => updateReport(rep)}
                                    className="rounded-lg bg-forest-900 px-3 py-2 text-xs font-semibold text-white hover:bg-forest-800 sm:col-span-2"
                                >
                                    Simpan
                                </button>
                            </div>
                        </div>
                    ))
                )}

                <Pagination
                    currentPage={reports.current_page}
                    lastPage={reports.last_page}
                    total={reports.total}
                    prevUrl={reports.prev_page_url}
                    nextUrl={reports.next_page_url}
                />
            </div>
        </AdminLayout>
    );
}

import { Head, Link } from '@inertiajs/react';
import { DemoBadge, ReportStatusBadge, SubmissionStatusBadge } from '../../components/StatusBadge';
import { AdminLayout } from '../../layouts/AdminLayout';
import {
    formatShortDate,
    REPORT_TYPE_LABEL,
    type ReportStatus,
    type ReportType,
    type SubmissionStatus,
} from '../../types';

interface StatCountItem {
    name: string;
    color: string | null;
    count: number;
}

interface DashboardProps {
    stats: {
        total_locations: number;
        total_categories: number;
        total_regencies: number;
        pending_submissions: number;
        total_reports: number;
        pending_reports: number;
    };
    byCategory: StatCountItem[];
    byRegency: StatCountItem[];
    recentLocations: {
        id: number;
        name: string;
        slug: string;
        category_name: string;
        regency_name: string;
        status: string;
        is_demo: boolean;
        updated_at: string;
    }[];
    recentSubmissions: {
        id: number;
        tracking_code: string;
        name: string;
        submitter_name: string;
        category_name: string;
        status: SubmissionStatus;
        created_at: string;
    }[];
    recentReports: {
        id: number;
        tracking_code: string;
        location_name: string;
        report_type: ReportType;
        status: ReportStatus;
        created_at: string;
    }[];
}

export default function Dashboard({
    stats,
    byCategory,
    byRegency,
    recentLocations,
    recentSubmissions,
    recentReports,
}: DashboardProps) {
    const maxCat = Math.max(1, ...byCategory.map((i) => i.count));
    const maxReg = Math.max(1, ...byRegency.map((i) => i.count));

    return (
        <AdminLayout
            title="Dashboard Administrator"
            subtitle="Ringkasan keseluruhan fasilitas, kategori, usulan masyarakat, dan laporan Bali Green Map."
            actions={
                <Link
                    href="/admin/locations/create"
                    className="rounded-lg bg-forest-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-forest-800"
                >
                    + Tambah Lokasi
                </Link>
            }
        >
            <Head title="Dashboard Admin — Bali Green Map" />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-line bg-surface p-5">
                    <p className="text-xs font-medium text-ink-subtle">Total Lokasi Aktif/Terdata</p>
                    <p className="mt-2 font-mono text-2xl font-bold text-forest-900">{stats.total_locations}</p>
                    <Link
                        href="/admin/locations"
                        className="mt-2 inline-block text-[11px] font-semibold text-forest-800 hover:underline"
                    >
                        Kelola lokasi →
                    </Link>
                </div>
                <div className="rounded-xl border border-line bg-surface p-5">
                    <p className="text-xs font-medium text-ink-subtle">Total Kategori</p>
                    <p className="mt-2 font-mono text-2xl font-bold text-forest-900">{stats.total_categories}</p>
                    <p className="mt-2 text-[11px] text-ink-muted">{stats.total_regencies} Kabupaten/Kota Bali</p>
                </div>
                <div className="rounded-xl border border-line bg-surface p-5">
                    <p className="text-xs font-medium text-ink-subtle">Usulan Menunggu Verifikasi</p>
                    <p className="mt-2 font-mono text-2xl font-bold text-earth-600">{stats.pending_submissions}</p>
                    <Link
                        href="/admin/submissions?status=pending"
                        className="mt-2 inline-block text-[11px] font-semibold text-earth-600 hover:underline"
                    >
                        Tinjau antrean →
                    </Link>
                </div>
                <div className="rounded-xl border border-line bg-surface p-5">
                    <p className="text-xs font-medium text-ink-subtle">Total Laporan Masyarakat</p>
                    <p className="mt-2 font-mono text-2xl font-bold text-ink">{stats.total_reports}</p>
                    <p className="mt-2 text-[11px] text-earth-600">{stats.pending_reports} menunggu pemeriksaan</p>
                </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
                <section className="rounded-xl border border-line bg-surface p-5">
                    <h2 className="text-sm font-bold text-ink">Lokasi per Kategori</h2>
                    <div className="mt-4 space-y-3">
                        {byCategory.map((item) => (
                            <div key={item.name}>
                                <div className="flex items-center justify-between text-xs">
                                    <span className="truncate font-medium text-ink-muted">{item.name}</span>
                                    <span className="font-mono font-semibold text-ink">{item.count}</span>
                                </div>
                                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-canvas">
                                    <div
                                        className="h-full rounded-full transition-all"
                                        style={{
                                            width: `${(item.count / maxCat) * 100}%`,
                                            backgroundColor: item.color ?? '#2D6A4F',
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="rounded-xl border border-line bg-surface p-5">
                    <h2 className="text-sm font-bold text-ink">Lokasi per Kabupaten / Kota</h2>
                    <div className="mt-4 space-y-3">
                        {byRegency.map((item) => (
                            <div key={item.name}>
                                <div className="flex items-center justify-between text-xs">
                                    <span className="truncate font-medium text-ink-muted">{item.name}</span>
                                    <span className="font-mono font-semibold text-ink">{item.count}</span>
                                </div>
                                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-canvas">
                                    <div
                                        className="h-full rounded-full bg-forest-700 transition-all"
                                        style={{ width: `${(item.count / maxReg) * 100}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
                <section className="rounded-xl border border-line bg-surface p-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold text-ink">Lokasi Terbaru</h2>
                        <Link
                            href="/admin/locations"
                            className="text-[11px] font-semibold text-forest-800 hover:underline"
                        >
                            Semua
                        </Link>
                    </div>
                    <div className="mt-4 space-y-3">
                        {recentLocations.length === 0 ? (
                            <p className="text-xs text-ink-subtle">Belum ada lokasi.</p>
                        ) : (
                            recentLocations.map((loc) => (
                                <Link
                                    key={loc.id}
                                    href={`/admin/locations/${loc.slug}/edit`}
                                    className="block rounded-lg border border-line p-3 transition hover:border-forest-700"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="truncate text-xs font-bold text-ink">{loc.name}</p>
                                        {loc.is_demo ? <DemoBadge /> : null}
                                    </div>
                                    <p className="mt-0.5 text-[11px] text-ink-muted">
                                        {loc.category_name} · {loc.regency_name}
                                    </p>
                                </Link>
                            ))
                        )}
                    </div>
                </section>

                <section className="rounded-xl border border-line bg-surface p-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold text-ink">Usulan Terbaru</h2>
                        <Link
                            href="/admin/submissions"
                            className="text-[11px] font-semibold text-forest-800 hover:underline"
                        >
                            Semua
                        </Link>
                    </div>
                    <div className="mt-4 space-y-3">
                        {recentSubmissions.length === 0 ? (
                            <p className="text-xs text-ink-subtle">Belum ada usulan masuk.</p>
                        ) : (
                            recentSubmissions.map((sub) => (
                                <Link
                                    key={sub.id}
                                    href={`/admin/submissions/${sub.id}`}
                                    className="block rounded-lg border border-line p-3 transition hover:border-forest-700"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="truncate text-xs font-bold text-ink">{sub.name}</p>
                                        <SubmissionStatusBadge status={sub.status} />
                                    </div>
                                    <p className="mt-0.5 text-[11px] text-ink-muted">
                                        {sub.submitter_name} · {formatShortDate(sub.created_at)}
                                    </p>
                                </Link>
                            ))
                        )}
                    </div>
                </section>

                <section className="rounded-xl border border-line bg-surface p-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold text-ink">Laporan Terbaru</h2>
                        <Link
                            href="/admin/reports"
                            className="text-[11px] font-semibold text-forest-800 hover:underline"
                        >
                            Semua
                        </Link>
                    </div>
                    <div className="mt-4 space-y-3">
                        {recentReports.length === 0 ? (
                            <p className="text-xs text-ink-subtle">Belum ada laporan warga.</p>
                        ) : (
                            recentReports.map((rep) => (
                                <Link
                                    key={rep.id}
                                    href="/admin/reports"
                                    className="block rounded-lg border border-line p-3 transition hover:border-forest-700"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="truncate text-xs font-bold text-ink">{rep.location_name}</p>
                                        <ReportStatusBadge status={rep.status} />
                                    </div>
                                    <p className="mt-0.5 text-[11px] text-ink-muted">
                                        {REPORT_TYPE_LABEL[rep.report_type] ?? rep.report_type}
                                    </p>
                                </Link>
                            ))
                        )}
                    </div>
                </section>
            </div>
        </AdminLayout>
    );
}

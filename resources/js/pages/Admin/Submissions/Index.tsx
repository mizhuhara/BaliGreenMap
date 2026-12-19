import { Head, Link, router } from '@inertiajs/react';
import { Pagination } from '../../../components/Pagination';
import { SubmissionStatusBadge } from '../../../components/StatusBadge';
import { AdminLayout } from '../../../layouts/AdminLayout';
import { formatShortDate, type Paginated, type SubmissionStatus } from '../../../types';

interface SubmissionRow {
    id: number;
    tracking_code: string;
    submitter_name: string;
    name: string;
    category_name: string;
    regency_name: string;
    status: SubmissionStatus;
    created_at: string;
}

interface Props {
    submissions: Paginated<SubmissionRow>;
    filters: { status?: string | null };
}

export default function AdminSubmissionsIndex({ submissions, filters }: Props) {
    const currentStatus = filters.status ?? '';

    function filterByStatus(status: string) {
        router.get('/admin/submissions', status ? { status } : {}, { preserveState: true });
    }

    return (
        <AdminLayout
            title="Verifikasi Usulan Lokasi"
            subtitle="Periksa keakuratan lokasi yang diusulkan masyarakat sebelum dipublikasikan ke peta Bali."
        >
            <Head title="Verifikasi Usulan — Bali Green Map" />

            <div className="mb-4 flex flex-wrap gap-2">
                {[
                    { value: '', label: 'Semua' },
                    { value: 'pending', label: 'Menunggu' },
                    { value: 'approved', label: 'Disetujui' },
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

            <div className="rounded-xl border border-line bg-surface p-4">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-line text-[11px] font-semibold text-ink-subtle uppercase">
                            <tr>
                                <th className="px-3 py-3">Kode</th>
                                <th className="px-3 py-3">Nama Usulan</th>
                                <th className="px-3 py-3">Pengusul</th>
                                <th className="px-3 py-3">Wilayah</th>
                                <th className="px-3 py-3">Status</th>
                                <th className="px-3 py-3">Tanggal</th>
                                <th className="px-3 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                            {submissions.data.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-3 py-8 text-center text-ink-muted">
                                        Tidak ada usulan lokasi pada status ini.
                                    </td>
                                </tr>
                            ) : (
                                submissions.data.map((sub) => (
                                    <tr key={sub.id} className="hover:bg-canvas/50">
                                        <td className="px-3 py-3 font-mono font-semibold text-ink-subtle">
                                            {sub.tracking_code}
                                        </td>
                                        <td className="px-3 py-3">
                                            <p className="font-semibold text-ink">{sub.name}</p>
                                            <p className="text-[11px] text-ink-muted">{sub.category_name}</p>
                                        </td>
                                        <td className="px-3 py-3 text-ink-muted">{sub.submitter_name}</td>
                                        <td className="px-3 py-3 text-ink-muted">{sub.regency_name}</td>
                                        <td className="px-3 py-3">
                                            <SubmissionStatusBadge status={sub.status} />
                                        </td>
                                        <td className="px-3 py-3 text-ink-subtle">{formatShortDate(sub.created_at)}</td>
                                        <td className="px-3 py-3 text-right">
                                            <Link
                                                href={`/admin/submissions/${sub.id}`}
                                                className="font-semibold text-forest-800 hover:underline"
                                            >
                                                Tinjau →
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <Pagination
                    currentPage={submissions.current_page}
                    lastPage={submissions.last_page}
                    total={submissions.total}
                    prevUrl={submissions.prev_page_url}
                    nextUrl={submissions.next_page_url}
                />
            </div>
        </AdminLayout>
    );
}

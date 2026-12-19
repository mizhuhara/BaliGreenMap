import { Head } from '@inertiajs/react';
import { Pagination } from '../../components/Pagination';
import { AdminLayout } from '../../layouts/AdminLayout';
import { formatShortDate, type Paginated } from '../../types';

interface LogRow {
    id: number;
    actor_name: string;
    action: string;
    subject_type: string;
    subject_id: number;
    summary: string;
    created_at: string;
}

export default function ActivityLogs({ logs }: { logs: Paginated<LogRow> }) {
    return (
        <AdminLayout
            title="Riwayat Aktivitas"
            subtitle="Catatan audit pengelolaan data lokasi, kategori, wilayah, usulan, dan laporan."
        >
            <Head title="Riwayat Aktivitas — Bali Green Map" />

            <div className="rounded-xl border border-line bg-surface p-4">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-line text-[11px] font-semibold text-ink-subtle uppercase">
                            <tr>
                                <th className="px-3 py-3">Waktu</th>
                                <th className="px-3 py-3">Admin</th>
                                <th className="px-3 py-3">Aksi</th>
                                <th className="px-3 py-3">Ringkasan Perubahan</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                            {logs.data.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-3 py-8 text-center text-ink-muted">
                                        Belum ada riwayat aktivitas tercatat.
                                    </td>
                                </tr>
                            ) : (
                                logs.data.map((log) => (
                                    <tr key={log.id} className="hover:bg-canvas/50">
                                        <td className="px-3 py-3 whitespace-nowrap text-ink-subtle">
                                            {formatShortDate(log.created_at)}
                                        </td>
                                        <td className="px-3 py-3 font-semibold text-ink">{log.actor_name}</td>
                                        <td className="px-3 py-3">
                                            <span className="rounded bg-forest-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-forest-900">
                                                {log.action}
                                            </span>
                                        </td>
                                        <td className="px-3 py-3 text-ink-muted">{log.summary}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <Pagination
                    currentPage={logs.current_page}
                    lastPage={logs.last_page}
                    total={logs.total}
                    prevUrl={logs.prev_page_url}
                    nextUrl={logs.next_page_url}
                />
            </div>
        </AdminLayout>
    );
}

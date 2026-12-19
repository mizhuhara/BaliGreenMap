import { Head, Link, useForm } from '@inertiajs/react';
import { SubmissionStatusBadge } from '../../../components/StatusBadge';
import { AdminLayout } from '../../../layouts/AdminLayout';
import { formatShortDate, type SubmissionStatus } from '../../../types';

interface SubmissionDetail {
    id: number;
    tracking_code: string;
    submitter_name: string;
    submitter_email: string | null;
    submitter_phone: string | null;
    name: string;
    description: string;
    address: string;
    latitude: string;
    longitude: string;
    operating_hours: string | null;
    additional_notes: string | null;
    photo_urls: string[];
    category_name: string;
    regency_name: string;
    status: SubmissionStatus;
    admin_notes: string | null;
    approved_location_slug: string | null;
    created_at: string;
    reviewed_at: string | null;
}

export default function AdminSubmissionShow({ submission }: { submission: SubmissionDetail }) {
    const form = useForm({
        decision: 'approve',
        admin_notes: submission.admin_notes ?? '',
    });

    function submitDecision(decision: 'approve' | 'reject') {
        form.transform((data) => ({ ...data, decision }));
        form.patch(`/admin/submissions/${submission.id}`);
    }

    return (
        <AdminLayout
            title={`Tinjau Usulan ${submission.tracking_code}`}
            subtitle="Setujui untuk mempublikasikan langsung sebagai lokasi baru, atau tolak dengan catatan."
            actions={
                <Link
                    href="/admin/submissions"
                    className="rounded-lg border border-line bg-surface px-3.5 py-2 text-xs font-medium text-ink"
                >
                    ← Kembali
                </Link>
            }
        >
            <Head title={`Tinjau ${submission.tracking_code} — Bali Green Map`} />

            <div className="space-y-6 rounded-xl border border-line bg-surface p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                    <div>
                        <p className="font-mono text-xs text-ink-subtle">{submission.tracking_code}</p>
                        <h2 className="mt-1 text-xl font-bold text-ink">{submission.name}</h2>
                    </div>
                    <SubmissionStatusBadge status={submission.status} />
                </div>

                <dl className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
                    <div>
                        <dt className="text-ink-subtle">Kategori &amp; Wilayah</dt>
                        <dd className="mt-1 font-semibold text-ink">
                            {submission.category_name} · {submission.regency_name}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-ink-subtle">Pengusul</dt>
                        <dd className="mt-1 font-semibold text-ink">
                            {submission.submitter_name}{' '}
                            {submission.submitter_email ? `(${submission.submitter_email})` : ''}
                        </dd>
                    </div>
                    <div className="sm:col-span-2">
                        <dt className="text-ink-subtle">Deskripsi</dt>
                        <dd className="mt-1 text-ink">{submission.description}</dd>
                    </div>
                    <div className="sm:col-span-2">
                        <dt className="text-ink-subtle">Alamat</dt>
                        <dd className="mt-1 text-ink">{submission.address}</dd>
                    </div>
                    <div>
                        <dt className="text-ink-subtle">Koordinat</dt>
                        <dd className="mt-1 font-mono font-semibold text-ink">
                            {submission.latitude}, {submission.longitude}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-ink-subtle">Tanggal Dikirim</dt>
                        <dd className="mt-1 font-medium text-ink">{formatShortDate(submission.created_at)}</dd>
                    </div>
                    {submission.operating_hours ? (
                        <div>
                            <dt className="text-ink-subtle">Jam Operasional</dt>
                            <dd className="mt-1 text-ink">{submission.operating_hours}</dd>
                        </div>
                    ) : null}
                    {submission.additional_notes ? (
                        <div className="sm:col-span-2">
                            <dt className="text-ink-subtle">Catatan Tambahan Warga</dt>
                            <dd className="mt-1 text-ink">{submission.additional_notes}</dd>
                        </div>
                    ) : null}
                </dl>

                {submission.photo_urls.length > 0 ? (
                    <div>
                        <p className="mb-2 text-xs font-semibold text-ink">Foto Lampiran</p>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            {submission.photo_urls.map((url) => (
                                <img
                                    key={url}
                                    src={url}
                                    alt={submission.name}
                                    className="h-44 w-full rounded-lg border border-line object-cover"
                                />
                            ))}
                        </div>
                    </div>
                ) : null}

                {submission.status === 'pending' ? (
                    <div className="space-y-4 border-t border-line pt-5">
                        <div>
                            <label className="block text-xs font-semibold text-ink">
                                Catatan Verifikasi / Alasan Penolakan (opsional)
                            </label>
                            <textarea
                                rows={2}
                                value={form.data.admin_notes}
                                onChange={(e) => form.setData('admin_notes', e.target.value)}
                                className="mt-1 block w-full rounded-lg border border-line px-3 py-2 text-xs"
                                placeholder="Tulis catatan yang dapat dibaca pengusul di halaman Cek Status..."
                            />
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <button
                                type="button"
                                disabled={form.processing}
                                onClick={() => submitDecision('approve')}
                                className="rounded-lg bg-forest-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-forest-800 disabled:opacity-60"
                            >
                                Setujui &amp; Publikasikan ke Peta
                            </button>
                            <button
                                type="button"
                                disabled={form.processing}
                                onClick={() => submitDecision('reject')}
                                className="rounded-lg border border-red-200 bg-red-50 px-5 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
                            >
                                Tolak Usulan
                            </button>
                        </div>
                    </div>
                ) : submission.approved_location_slug ? (
                    <div className="border-t border-line pt-4">
                        <Link
                            href={`/admin/locations/${submission.approved_location_slug}/edit`}
                            className="inline-block rounded-lg bg-forest-900 px-4 py-2 text-xs font-semibold text-white"
                        >
                            Edit Lokasi Terpublikasi →
                        </Link>
                    </div>
                ) : null}
            </div>
        </AdminLayout>
    );
}

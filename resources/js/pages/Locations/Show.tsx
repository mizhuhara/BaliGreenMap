import { Head, Link, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import { CategoryIcon } from '../../components/CategoryIcon';
import { DemoBadge, LocationStatusBadge } from '../../components/StatusBadge';
import { PublicLayout } from '../../layouts/PublicLayout';
import { formatShortDate, REPORT_TYPE_LABEL, type LocationStatus, type ReportType } from '../../types';

interface LocationPhotoDto {
    id: number;
    url: string;
    thumbnail_url: string;
    caption: string | null;
    is_primary: boolean;
}

interface LocationDetail {
    id: number;
    name: string;
    slug: string;
    description: string;
    address: string;
    latitude: string;
    longitude: string;
    lat_num: number;
    lng_num: number;
    operating_hours: string | null;
    contact_info: string | null;
    status: LocationStatus;
    is_demo: boolean;
    last_verified_at: string | null;
    updated_at: string;
    category: {
        id: number;
        name: string;
        slug: string;
        icon_name: string;
        marker_color: string;
    };
    regency: {
        id: number;
        name: string;
        slug: string;
    };
    photos: LocationPhotoDto[];
}

export default function ShowLocation({ location }: { location: LocationDetail }) {
    const [copied, setCopied] = useState(false);
    const [showReportForm, setShowReportForm] = useState(false);

    const reportForm = useForm({
        reporter_name: '',
        reporter_contact: '',
        report_type: 'wrong_info' as ReportType,
        description: '',
        evidence_photo: null as File | null,
    });

    const directionsUrl = `https://www.openstreetmap.org/directions?to=${location.lat_num}%2C${location.lng_num}`;
    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${location.lat_num},${location.lng_num}`;

    function handleCopyCoords() {
        const text = `${location.latitude}, ${location.longitude}`;
        void navigator.clipboard?.writeText(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
    }

    function handleReportSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        reportForm.post(`/locations/${location.slug}/reports`, {
            forceFormData: true,
        });
    }

    return (
        <PublicLayout>
            <Head title={`${location.name} — Bali Green Map`} />

            <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
                <div className="mb-5 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                    <Link href="/map" className="hover:text-forest-900">
                        ← Kembali ke Peta
                    </Link>
                    <span>/</span>
                    <Link
                        href={`/map?category=${encodeURIComponent(location.category.slug)}`}
                        className="hover:text-forest-900"
                    >
                        {location.category.name}
                    </Link>
                </div>

                <div className="overflow-hidden rounded-2xl border border-line bg-surface">
                    {location.photos.length > 0 ? (
                        <div className="grid grid-cols-1 gap-1 bg-canvas md:grid-cols-3">
                            <img
                                src={location.photos[0].url}
                                alt={location.photos[0].caption ?? location.name}
                                className={`h-72 w-full object-cover md:h-96 ${
                                    location.photos.length === 1 ? 'md:col-span-3' : 'md:col-span-2'
                                }`}
                            />
                            {location.photos.length > 1 ? (
                                <div className="grid grid-cols-2 gap-1 md:grid-cols-1">
                                    {location.photos.slice(1, 3).map((photo) => (
                                        <img
                                            key={photo.id}
                                            src={photo.url}
                                            alt={photo.caption ?? location.name}
                                            className="h-36 w-full object-cover md:h-[11.875rem]"
                                        />
                                    ))}
                                </div>
                            ) : null}
                        </div>
                    ) : (
                        <div className="flex h-48 items-center justify-center gap-3 bg-forest-50 text-forest-800">
                            <span
                                className="flex h-12 w-12 items-center justify-center rounded-xl text-white"
                                style={{ backgroundColor: location.category.marker_color }}
                            >
                                <CategoryIcon name={location.category.icon_name} className="h-6 w-6" />
                            </span>
                            <div className="text-xs">
                                <p className="font-semibold">Foto fasilitas belum tersedia</p>
                                <p className="text-ink-muted">
                                    Bantu lengkapi foto melalui tombol laporkan ketidaksesuaian.
                                </p>
                            </div>
                        </div>
                    )}

                    <div className="p-6 sm:p-8">
                        <div className="flex flex-wrap items-center gap-2">
                            <span
                                className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold text-white"
                                style={{ backgroundColor: location.category.marker_color }}
                            >
                                <CategoryIcon name={location.category.icon_name} className="h-3.5 w-3.5" />
                                {location.category.name}
                            </span>
                            <LocationStatusBadge status={location.status} />
                            {location.is_demo ? <DemoBadge /> : null}
                        </div>

                        <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl">{location.name}</h1>

                        <p className="mt-3 text-sm leading-relaxed text-ink-muted">{location.description}</p>

                        <dl className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-line bg-canvas p-5 text-xs sm:grid-cols-2">
                            <div>
                                <dt className="font-medium text-ink-subtle">Alamat Lengkap</dt>
                                <dd className="mt-1 font-medium text-ink">{location.address}</dd>
                            </div>
                            <div>
                                <dt className="font-medium text-ink-subtle">Kabupaten / Kota</dt>
                                <dd className="mt-1 font-medium text-ink">{location.regency.name}</dd>
                            </div>
                            <div>
                                <dt className="font-medium text-ink-subtle">Koordinat Geografis</dt>
                                <dd className="mt-1 flex flex-wrap items-center gap-2">
                                    <span className="font-mono font-semibold text-ink">
                                        {location.latitude}, {location.longitude}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={handleCopyCoords}
                                        className="rounded border border-line bg-surface px-2 py-0.5 text-[11px] font-medium text-ink-muted hover:border-forest-700 hover:text-forest-900"
                                    >
                                        {copied ? 'Disalin!' : 'Salin'}
                                    </button>
                                </dd>
                            </div>
                            <div>
                                <dt className="font-medium text-ink-subtle">Jam Operasional</dt>
                                <dd className="mt-1 font-medium text-ink">
                                    {location.operating_hours || 'Belum tersedia'}
                                </dd>
                            </div>
                            {location.contact_info ? (
                                <div>
                                    <dt className="font-medium text-ink-subtle">Kontak</dt>
                                    <dd className="mt-1 font-medium text-ink">{location.contact_info}</dd>
                                </div>
                            ) : null}
                            <div>
                                <dt className="font-medium text-ink-subtle">Terakhir Diperbarui</dt>
                                <dd className="mt-1 font-medium text-ink">{formatShortDate(location.updated_at)}</dd>
                            </div>
                        </dl>

                        <div className="mt-6 flex flex-wrap items-center gap-3">
                            <a
                                href={googleMapsUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-lg bg-forest-900 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-forest-800"
                            >
                                Petunjuk Arah (Google Maps) ↗
                            </a>
                            <a
                                href={directionsUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-lg border border-line bg-surface px-4 py-2.5 text-xs font-semibold text-ink transition hover:border-forest-700"
                            >
                                Rute OpenStreetMap ↗
                            </a>
                            <button
                                type="button"
                                onClick={() => setShowReportForm((prev) => !prev)}
                                className="rounded-lg border border-earth-600/30 bg-earth-100 px-4 py-2.5 text-xs font-semibold text-earth-600 transition hover:bg-earth-100/80"
                            >
                                {showReportForm ? 'Tutup Form Laporan' : 'Laporkan Informasi Salah'}
                            </button>
                        </div>

                        {showReportForm ? (
                            <form
                                onSubmit={handleReportSubmit}
                                className="mt-6 space-y-4 rounded-xl border border-line bg-canvas p-5"
                                noValidate
                            >
                                <div>
                                    <h2 className="text-sm font-bold text-ink">Laporkan Ketidaksesuaian Lokasi</h2>
                                    <p className="text-xs text-ink-muted">
                                        Bantu kami menjaga akurasi informasi fasilitas ini.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <label htmlFor="report_type" className="block text-xs font-semibold text-ink">
                                            Jenis Permasalahan *
                                        </label>
                                        <select
                                            id="report_type"
                                            value={reportForm.data.report_type}
                                            onChange={(e) =>
                                                reportForm.setData('report_type', e.target.value as ReportType)
                                            }
                                            className="mt-1.5 block w-full rounded-lg border border-line bg-surface px-3 py-2 text-xs focus:border-forest-700 focus:outline-none"
                                        >
                                            {(Object.keys(REPORT_TYPE_LABEL) as ReportType[]).map((key) => (
                                                <option key={key} value={key}>
                                                    {REPORT_TYPE_LABEL[key]}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label htmlFor="reporter_name" className="block text-xs font-semibold text-ink">
                                            Nama Anda (opsional)
                                        </label>
                                        <input
                                            id="reporter_name"
                                            type="text"
                                            value={reportForm.data.reporter_name}
                                            onChange={(e) => reportForm.setData('reporter_name', e.target.value)}
                                            className="mt-1.5 block w-full rounded-lg border border-line bg-surface px-3 py-2 text-xs focus:border-forest-700 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label
                                            htmlFor="reporter_contact"
                                            className="block text-xs font-semibold text-ink"
                                        >
                                            Email / No. WA (opsional)
                                        </label>
                                        <input
                                            id="reporter_contact"
                                            type="text"
                                            value={reportForm.data.reporter_contact}
                                            onChange={(e) => reportForm.setData('reporter_contact', e.target.value)}
                                            className="mt-1.5 block w-full rounded-lg border border-line bg-surface px-3 py-2 text-xs focus:border-forest-700 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label
                                            htmlFor="evidence_photo"
                                            className="block text-xs font-semibold text-ink"
                                        >
                                            Foto Bukti (opsional, maks 5 MB)
                                        </label>
                                        <input
                                            id="evidence_photo"
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            onChange={(e) =>
                                                reportForm.setData('evidence_photo', e.target.files?.[0] ?? null)
                                            }
                                            className="mt-1.5 block w-full rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs text-ink-muted"
                                        />
                                        {reportForm.errors.evidence_photo ? (
                                            <p className="mt-1 text-xs text-red-700">
                                                {reportForm.errors.evidence_photo}
                                            </p>
                                        ) : null}
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label htmlFor="description" className="block text-xs font-semibold text-ink">
                                            Penjelasan Detail *
                                        </label>
                                        <textarea
                                            id="description"
                                            rows={3}
                                            required
                                            value={reportForm.data.description}
                                            onChange={(e) => reportForm.setData('description', e.target.value)}
                                            placeholder="Jelaskan kondisi aktual lokasi di lapangan..."
                                            className="mt-1.5 block w-full rounded-lg border border-line bg-surface px-3 py-2 text-xs focus:border-forest-700 focus:outline-none"
                                        />
                                        {reportForm.errors.description ? (
                                            <p className="mt-1 text-xs text-red-700">{reportForm.errors.description}</p>
                                        ) : null}
                                    </div>
                                </div>

                                <div className="flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={reportForm.processing}
                                        className="rounded-lg bg-forest-900 px-5 py-2 text-xs font-semibold text-white transition hover:bg-forest-800 disabled:opacity-60"
                                    >
                                        {reportForm.processing ? 'Mengirim...' : 'Kirim Laporan'}
                                    </button>
                                </div>
                            </form>
                        ) : null}
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}

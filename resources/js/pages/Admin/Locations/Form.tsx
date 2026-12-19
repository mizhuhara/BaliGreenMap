import { Head, Link, router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { MapPicker } from '../../../components/MapPicker';
import { AdminLayout } from '../../../layouts/AdminLayout';
import type { LocationStatus } from '../../../types';

interface PhotoItem {
    id: number;
    url: string;
    caption: string | null;
    is_primary: boolean;
}

interface LocationDetail {
    id: number;
    category_id: number;
    regency_id: number;
    name: string;
    slug: string;
    description: string;
    address: string;
    latitude: string;
    longitude: string;
    operating_hours: string | null;
    contact_info: string | null;
    status: LocationStatus;
    is_demo: boolean;
    photos: PhotoItem[];
}

interface Props {
    location: LocationDetail | null;
    categories: { id: number; name: string }[];
    regencies: { id: number; name: string }[];
}

export default function AdminLocationForm({ location, categories, regencies }: Props) {
    const isEdit = Boolean(location);
    const form = useForm({
        category_id: location ? String(location.category_id) : String(categories[0]?.id ?? ''),
        regency_id: location ? String(location.regency_id) : String(regencies[0]?.id ?? ''),
        name: location?.name ?? '',
        description: location?.description ?? '',
        address: location?.address ?? '',
        latitude: location?.latitude ?? '-8.6704580',
        longitude: location?.longitude ?? '115.2126290',
        operating_hours: location?.operating_hours ?? '',
        contact_info: location?.contact_info ?? '',
        status: (location?.status ?? 'active') as LocationStatus,
        is_demo: location?.is_demo ?? false,
        photo: null as File | null,
    });

    const photoForm = useForm({
        photo: null as File | null,
        caption: '',
    });

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (location) {
            form.post(`/admin/locations/${location.slug}`, { forceFormData: true });
        } else {
            form.post('/admin/locations', { forceFormData: true });
        }
    }

    function handleUploadPhoto(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!location || !photoForm.data.photo) return;
        photoForm.post(`/admin/locations/${location.slug}/photos`, {
            forceFormData: true,
            onSuccess: () => photoForm.reset(),
        });
    }

    return (
        <AdminLayout
            title={isEdit ? `Edit Lokasi: ${location?.name}` : 'Tambah Lokasi Baru'}
            subtitle="Pastikan titik koordinat berada di wilayah Bali dan informasi telah diverifikasi."
            actions={
                <Link
                    href="/admin/locations"
                    className="rounded-lg border border-line bg-surface px-3.5 py-2 text-xs font-medium text-ink"
                >
                    ← Kembali
                </Link>
            }
        >
            <Head title={`${isEdit ? 'Edit' : 'Tambah'} Lokasi — Bali Green Map`} />

            <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-line bg-surface p-6" noValidate>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-ink">Nama Fasilitas *</label>
                        <input
                            type="text"
                            required
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            className="mt-1 block w-full rounded-lg border border-line px-3.5 py-2 text-sm"
                        />
                        {form.errors.name ? <p className="mt-1 text-xs text-red-700">{form.errors.name}</p> : null}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-ink">Kategori *</label>
                        <select
                            value={form.data.category_id}
                            onChange={(e) => form.setData('category_id', e.target.value)}
                            className="mt-1 block w-full rounded-lg border border-line px-3 py-2 text-sm"
                        >
                            {categories.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-ink">Kabupaten / Kota *</label>
                        <select
                            value={form.data.regency_id}
                            onChange={(e) => form.setData('regency_id', e.target.value)}
                            className="mt-1 block w-full rounded-lg border border-line px-3 py-2 text-sm"
                        >
                            {regencies.map((r) => (
                                <option key={r.id} value={r.id}>
                                    {r.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-ink">Deskripsi *</label>
                        <textarea
                            rows={3}
                            required
                            value={form.data.description}
                            onChange={(e) => form.setData('description', e.target.value)}
                            className="mt-1 block w-full rounded-lg border border-line px-3.5 py-2 text-sm"
                        />
                    </div>

                    <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-ink">Alamat Lengkap *</label>
                        <textarea
                            rows={2}
                            required
                            value={form.data.address}
                            onChange={(e) => form.setData('address', e.target.value)}
                            className="mt-1 block w-full rounded-lg border border-line px-3.5 py-2 text-sm"
                        />
                    </div>

                    <div className="sm:col-span-2">
                        <MapPicker
                            latitude={form.data.latitude}
                            longitude={form.data.longitude}
                            onChange={(lat, lng) =>
                                form.setData((prev) => ({ ...prev, latitude: lat, longitude: lng }))
                            }
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-ink">Latitude *</label>
                        <input
                            type="text"
                            required
                            value={form.data.latitude}
                            onChange={(e) => form.setData('latitude', e.target.value)}
                            className="mt-1 block w-full rounded-lg border border-line px-3 py-2 font-mono text-sm"
                        />
                        {form.errors.latitude ? (
                            <p className="mt-1 text-xs text-red-700">{form.errors.latitude}</p>
                        ) : null}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-ink">Longitude *</label>
                        <input
                            type="text"
                            required
                            value={form.data.longitude}
                            onChange={(e) => form.setData('longitude', e.target.value)}
                            className="mt-1 block w-full rounded-lg border border-line px-3 py-2 font-mono text-sm"
                        />
                        {form.errors.longitude ? (
                            <p className="mt-1 text-xs text-red-700">{form.errors.longitude}</p>
                        ) : null}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-ink">Jam Operasional</label>
                        <input
                            type="text"
                            value={form.data.operating_hours}
                            onChange={(e) => form.setData('operating_hours', e.target.value)}
                            className="mt-1 block w-full rounded-lg border border-line px-3 py-2 text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-ink">Kontak Resmi</label>
                        <input
                            type="text"
                            value={form.data.contact_info}
                            onChange={(e) => form.setData('contact_info', e.target.value)}
                            className="mt-1 block w-full rounded-lg border border-line px-3 py-2 text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-ink">Status Fasilitas</label>
                        <select
                            value={form.data.status}
                            onChange={(e) => form.setData('status', e.target.value as LocationStatus)}
                            className="mt-1 block w-full rounded-lg border border-line px-3 py-2 text-sm"
                        >
                            <option value="active">Aktif</option>
                            <option value="temporarily_closed">Tutup Sementara</option>
                            <option value="inactive">Tidak Aktif</option>
                        </select>
                    </div>

                    <div className="flex items-end pb-2">
                        <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
                            <input
                                type="checkbox"
                                checked={form.data.is_demo}
                                onChange={(e) => form.setData('is_demo', e.target.checked)}
                                className="h-4 w-4 rounded border-line text-earth-600"
                            />
                            Tandai sebagai Data Demonstrasi (is_demo)
                        </label>
                    </div>

                    {!isEdit ? (
                        <div className="sm:col-span-2">
                            <label className="block text-xs font-semibold text-ink">Foto Utama (opsional)</label>
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={(e) => form.setData('photo', e.target.files?.[0] ?? null)}
                                className="mt-1 block w-full rounded-lg border border-line px-3 py-2 text-xs"
                            />
                        </div>
                    ) : null}
                </div>

                <div className="flex justify-end border-t border-line pt-4">
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="rounded-lg bg-forest-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest-800 disabled:opacity-60"
                    >
                        {form.processing ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Tambahkan Lokasi'}
                    </button>
                </div>
            </form>

            {location ? (
                <section className="mt-6 rounded-xl border border-line bg-surface p-6">
                    <h2 className="text-sm font-bold text-ink">Galeri Foto Lokasi ({location.photos.length})</h2>

                    <form onSubmit={handleUploadPhoto} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
                        <div className="flex-1">
                            <label className="block text-xs font-semibold text-ink">Unggah Foto Baru</label>
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={(e) => photoForm.setData('photo', e.target.files?.[0] ?? null)}
                                className="mt-1 block w-full rounded-lg border border-line px-3 py-1.5 text-xs"
                            />
                        </div>
                        <div className="flex-1">
                            <label className="block text-xs font-semibold text-ink">Keterangan (opsional)</label>
                            <input
                                type="text"
                                value={photoForm.data.caption}
                                onChange={(e) => photoForm.setData('caption', e.target.value)}
                                className="mt-1 block w-full rounded-lg border border-line px-3 py-2 text-xs"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={photoForm.processing || !photoForm.data.photo}
                            className="rounded-lg bg-forest-900 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
                        >
                            Unggah
                        </button>
                    </form>

                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                        {location.photos.map((photo) => (
                            <div key={photo.id} className="overflow-hidden rounded-lg border border-line">
                                <img src={photo.url} alt={photo.caption ?? ''} className="h-36 w-full object-cover" />
                                <div className="flex items-center justify-between gap-2 p-2.5 text-[11px]">
                                    {photo.is_primary ? (
                                        <span className="font-semibold text-forest-800">Foto Utama</span>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                router.patch(`/admin/locations/${location.slug}/photos/${photo.id}`)
                                            }
                                            className="font-semibold text-ink-muted hover:text-forest-900"
                                        >
                                            Jadikan Utama
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() =>
                                            router.delete(`/admin/locations/${location.slug}/photos/${photo.id}`)
                                        }
                                        className="font-semibold text-red-700 hover:underline"
                                    >
                                        Hapus
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            ) : null}
        </AdminLayout>
    );
}

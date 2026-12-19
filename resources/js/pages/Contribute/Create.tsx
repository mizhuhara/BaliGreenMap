import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { MapPicker } from '../../components/MapPicker';
import { PublicLayout } from '../../layouts/PublicLayout';

interface OptionItem {
    id: number;
    name: string;
    slug: string;
    extra: string | null;
}

interface ContributeProps {
    categories: OptionItem[];
    regencies: OptionItem[];
    prefillName: string;
    prefillEmail: string;
}

export default function CreateSubmission({ categories, regencies, prefillName, prefillEmail }: ContributeProps) {
    const form = useForm({
        submitter_name: prefillName,
        submitter_email: prefillEmail,
        submitter_phone: '',
        category_id: categories[0]?.id ? String(categories[0].id) : '',
        regency_id: regencies[0]?.id ? String(regencies[0].id) : '',
        name: '',
        description: '',
        address: '',
        latitude: '-8.6704580',
        longitude: '115.2126290',
        operating_hours: '',
        additional_notes: '',
        photo: null as File | null,
    });

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        form.post('/contribute', {
            forceFormData: true,
        });
    }

    return (
        <PublicLayout>
            <Head title="Usulkan Lokasi Baru — Bali Green Map" />

            <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
                <div className="mb-8">
                    <span className="inline-block rounded-md bg-forest-100 px-2.5 py-1 text-xs font-semibold text-forest-900">
                        Kontribusi Masyarakat
                    </span>
                    <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                        Usulkan Fasilitas Ramah Lingkungan Baru
                    </h1>
                    <p className="mt-2 text-sm text-ink-muted">
                        Setiap usulan akan diverifikasi administrator terlebih dahulu sebelum tampil di peta publik.
                        Anda akan menerima <span className="font-semibold text-ink">Kode Lacak Unik</span> setelah
                        mengirim formulir ini.
                    </p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-6 rounded-xl border border-line bg-surface p-6 shadow-xs sm:p-8"
                    noValidate
                >
                    <section className="space-y-4">
                        <h2 className="border-b border-line pb-2 text-sm font-bold text-ink">1. Informasi Pengusul</h2>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div>
                                <label htmlFor="submitter_name" className="block text-xs font-semibold text-ink">
                                    Nama Lengkap *
                                </label>
                                <input
                                    id="submitter_name"
                                    type="text"
                                    required
                                    value={form.data.submitter_name}
                                    onChange={(e) => form.setData('submitter_name', e.target.value)}
                                    placeholder="Nama Anda"
                                    className="mt-1.5 block w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm focus:border-forest-700 focus:ring-2 focus:ring-forest-700/20 focus:outline-none"
                                />
                                {form.errors.submitter_name ? (
                                    <p className="mt-1 text-xs text-red-700">{form.errors.submitter_name}</p>
                                ) : null}
                            </div>
                            <div>
                                <label htmlFor="submitter_email" className="block text-xs font-semibold text-ink">
                                    Email (opsional)
                                </label>
                                <input
                                    id="submitter_email"
                                    type="email"
                                    value={form.data.submitter_email}
                                    onChange={(e) => form.setData('submitter_email', e.target.value)}
                                    placeholder="nama@email.com"
                                    className="mt-1.5 block w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm focus:border-forest-700 focus:ring-2 focus:ring-forest-700/20 focus:outline-none"
                                />
                                {form.errors.submitter_email ? (
                                    <p className="mt-1 text-xs text-red-700">{form.errors.submitter_email}</p>
                                ) : null}
                            </div>
                            <div>
                                <label htmlFor="submitter_phone" className="block text-xs font-semibold text-ink">
                                    No. Telepon / WA (opsional)
                                </label>
                                <input
                                    id="submitter_phone"
                                    type="text"
                                    value={form.data.submitter_phone}
                                    onChange={(e) => form.setData('submitter_phone', e.target.value)}
                                    placeholder="08xx..."
                                    className="mt-1.5 block w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm focus:border-forest-700 focus:ring-2 focus:ring-forest-700/20 focus:outline-none"
                                />
                                {form.errors.submitter_phone ? (
                                    <p className="mt-1 text-xs text-red-700">{form.errors.submitter_phone}</p>
                                ) : null}
                            </div>
                        </div>
                    </section>

                    <section className="space-y-4">
                        <h2 className="border-b border-line pb-2 text-sm font-bold text-ink">2. Detail Fasilitas</h2>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <label htmlFor="name" className="block text-xs font-semibold text-ink">
                                    Nama Lokasi / Fasilitas *
                                </label>
                                <input
                                    id="name"
                                    type="text"
                                    required
                                    value={form.data.name}
                                    onChange={(e) => form.setData('name', e.target.value)}
                                    placeholder="Contoh: Bank Sampah Banjar Karya Lestari"
                                    className="mt-1.5 block w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm focus:border-forest-700 focus:ring-2 focus:ring-forest-700/20 focus:outline-none"
                                />
                                {form.errors.name ? (
                                    <p className="mt-1 text-xs text-red-700">{form.errors.name}</p>
                                ) : null}
                            </div>

                            <div>
                                <label htmlFor="category_id" className="block text-xs font-semibold text-ink">
                                    Kategori *
                                </label>
                                <select
                                    id="category_id"
                                    required
                                    value={form.data.category_id}
                                    onChange={(e) => form.setData('category_id', e.target.value)}
                                    className="mt-1.5 block w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm focus:border-forest-700 focus:ring-2 focus:ring-forest-700/20 focus:outline-none"
                                >
                                    {categories.map((cat) => (
                                        <option key={cat.id} value={cat.id}>
                                            {cat.name}
                                        </option>
                                    ))}
                                </select>
                                {form.errors.category_id ? (
                                    <p className="mt-1 text-xs text-red-700">{form.errors.category_id}</p>
                                ) : null}
                            </div>

                            <div>
                                <label htmlFor="regency_id" className="block text-xs font-semibold text-ink">
                                    Kabupaten / Kota *
                                </label>
                                <select
                                    id="regency_id"
                                    required
                                    value={form.data.regency_id}
                                    onChange={(e) => form.setData('regency_id', e.target.value)}
                                    className="mt-1.5 block w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm focus:border-forest-700 focus:ring-2 focus:ring-forest-700/20 focus:outline-none"
                                >
                                    {regencies.map((reg) => (
                                        <option key={reg.id} value={reg.id}>
                                            {reg.name}
                                        </option>
                                    ))}
                                </select>
                                {form.errors.regency_id ? (
                                    <p className="mt-1 text-xs text-red-700">{form.errors.regency_id}</p>
                                ) : null}
                            </div>

                            <div className="sm:col-span-2">
                                <label htmlFor="description" className="block text-xs font-semibold text-ink">
                                    Deskripsi *
                                </label>
                                <textarea
                                    id="description"
                                    rows={3}
                                    required
                                    value={form.data.description}
                                    onChange={(e) => form.setData('description', e.target.value)}
                                    placeholder="Jelaskan jenis sampah/layanan yang tersedia atau fungsi ruang hijau ini..."
                                    className="mt-1.5 block w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm focus:border-forest-700 focus:ring-2 focus:ring-forest-700/20 focus:outline-none"
                                />
                                {form.errors.description ? (
                                    <p className="mt-1 text-xs text-red-700">{form.errors.description}</p>
                                ) : null}
                            </div>

                            <div className="sm:col-span-2">
                                <label htmlFor="address" className="block text-xs font-semibold text-ink">
                                    Alamat Lengkap *
                                </label>
                                <textarea
                                    id="address"
                                    rows={2}
                                    required
                                    value={form.data.address}
                                    onChange={(e) => form.setData('address', e.target.value)}
                                    placeholder="Jalan, Banjar/Desa, Kecamatan, Kabupaten/Kota"
                                    className="mt-1.5 block w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm focus:border-forest-700 focus:ring-2 focus:ring-forest-700/20 focus:outline-none"
                                />
                                {form.errors.address ? (
                                    <p className="mt-1 text-xs text-red-700">{form.errors.address}</p>
                                ) : null}
                            </div>
                        </div>
                    </section>

                    <section className="space-y-4">
                        <h2 className="border-b border-line pb-2 text-sm font-bold text-ink">
                            3. Titik Koordinat Bali
                        </h2>
                        <MapPicker
                            latitude={form.data.latitude}
                            longitude={form.data.longitude}
                            onChange={(lat, lng) => {
                                form.setData((prev) => ({ ...prev, latitude: lat, longitude: lng }));
                            }}
                        />
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label htmlFor="latitude" className="block text-xs font-semibold text-ink">
                                    Latitude *
                                </label>
                                <input
                                    id="latitude"
                                    type="text"
                                    required
                                    value={form.data.latitude}
                                    onChange={(e) => form.setData('latitude', e.target.value)}
                                    className="mt-1.5 block w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 font-mono text-sm focus:border-forest-700 focus:bg-surface focus:ring-2 focus:ring-forest-700/20 focus:outline-none"
                                />
                                {form.errors.latitude ? (
                                    <p className="mt-1 text-xs text-red-700">{form.errors.latitude}</p>
                                ) : null}
                            </div>
                            <div>
                                <label htmlFor="longitude" className="block text-xs font-semibold text-ink">
                                    Longitude *
                                </label>
                                <input
                                    id="longitude"
                                    type="text"
                                    required
                                    value={form.data.longitude}
                                    onChange={(e) => form.setData('longitude', e.target.value)}
                                    className="mt-1.5 block w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 font-mono text-sm focus:border-forest-700 focus:bg-surface focus:ring-2 focus:ring-forest-700/20 focus:outline-none"
                                />
                                {form.errors.longitude ? (
                                    <p className="mt-1 text-xs text-red-700">{form.errors.longitude}</p>
                                ) : null}
                            </div>
                        </div>
                    </section>

                    <section className="space-y-4">
                        <h2 className="border-b border-line pb-2 text-sm font-bold text-ink">
                            4. Foto &amp; Informasi Tambahan
                        </h2>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label htmlFor="operating_hours" className="block text-xs font-semibold text-ink">
                                    Jam Operasional (opsional)
                                </label>
                                <input
                                    id="operating_hours"
                                    type="text"
                                    value={form.data.operating_hours}
                                    onChange={(e) => form.setData('operating_hours', e.target.value)}
                                    placeholder="Contoh: Senin–Sabtu, 08:00–16:00 WITA"
                                    className="mt-1.5 block w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm focus:border-forest-700 focus:ring-2 focus:ring-forest-700/20 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label htmlFor="photo" className="block text-xs font-semibold text-ink">
                                    Foto Lokasi (opsional, maks 5 MB)
                                </label>
                                <input
                                    id="photo"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={(e) => form.setData('photo', e.target.files?.[0] ?? null)}
                                    className="mt-1.5 block w-full rounded-lg border border-line bg-surface px-3 py-2 text-xs text-ink-muted file:mr-3 file:rounded-md file:border-0 file:bg-forest-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-forest-900"
                                />
                                {form.errors.photo ? (
                                    <p className="mt-1 text-xs text-red-700">{form.errors.photo}</p>
                                ) : null}
                            </div>
                            <div className="sm:col-span-2">
                                <label htmlFor="additional_notes" className="block text-xs font-semibold text-ink">
                                    Catatan Tambahan (opsional)
                                </label>
                                <textarea
                                    id="additional_notes"
                                    rows={2}
                                    value={form.data.additional_notes}
                                    onChange={(e) => form.setData('additional_notes', e.target.value)}
                                    placeholder="Patokan jalan, syarat penyetoran sampah, kontak pengelola, dll."
                                    className="mt-1.5 block w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm focus:border-forest-700 focus:ring-2 focus:ring-forest-700/20 focus:outline-none"
                                />
                            </div>
                        </div>
                    </section>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                        <Link href="/map" className="text-xs font-medium text-ink-muted hover:text-ink">
                            ← Kembali ke Peta
                        </Link>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="rounded-lg bg-forest-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-800 disabled:opacity-60"
                        >
                            {form.processing ? 'Mengirim Usulan...' : 'Kirim Usulan untuk Verifikasi'}
                        </button>
                    </div>
                </form>
            </div>
        </PublicLayout>
    );
}

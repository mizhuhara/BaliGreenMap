import { Head, Link, router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import { Pagination } from '../../../components/Pagination';
import { DemoBadge, LocationStatusBadge } from '../../../components/StatusBadge';
import { AdminLayout } from '../../../layouts/AdminLayout';
import { formatShortDate, type LocationStatus, type Paginated } from '../../../types';

interface LocationRow {
    id: number;
    name: string;
    slug: string;
    address: string;
    category_name: string;
    marker_color: string;
    regency_name: string;
    status: LocationStatus;
    is_demo: boolean;
    photos_count: number;
    updated_at: string;
}

interface Props {
    locations: Paginated<LocationRow>;
    categories: { id: number; name: string }[];
    regencies: { id: number; name: string }[];
    filters: {
        q?: string | null;
        category_id?: number | null;
        regency_id?: number | null;
        status?: string | null;
    };
}

export default function AdminLocationsIndex({ locations, categories, regencies, filters }: Props) {
    const [q, setQ] = useState(filters.q ?? '');
    const [categoryId, setCategoryId] = useState(filters.category_id ? String(filters.category_id) : '');
    const [regencyId, setRegencyId] = useState(filters.regency_id ? String(filters.regency_id) : '');
    const [status, setStatus] = useState(filters.status ?? '');

    function applyFilter(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        router.get(
            '/admin/locations',
            {
                q: q || undefined,
                category_id: categoryId || undefined,
                regency_id: regencyId || undefined,
                status: status || undefined,
            },
            { preserveState: true },
        );
    }

    function handleDelete(loc: LocationRow) {
        if (!window.confirm(`Hapus lokasi "${loc.name}" dari peta publik?`)) return;
        router.delete(`/admin/locations/${loc.slug}`);
    }

    return (
        <AdminLayout
            title="Kelola Lokasi"
            subtitle="Tambahkan, edit, ubah status, dan kelola foto seluruh fasilitas ramah lingkungan di Bali."
            actions={
                <Link
                    href="/admin/locations/create"
                    className="rounded-lg bg-forest-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-forest-800"
                >
                    + Tambah Lokasi
                </Link>
            }
        >
            <Head title="Kelola Lokasi — Bali Green Map" />

            <form
                onSubmit={applyFilter}
                className="mb-5 grid grid-cols-1 gap-3 rounded-xl border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-5"
            >
                <input
                    type="search"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Cari nama atau alamat..."
                    className="rounded-lg border border-line px-3 py-2 text-xs focus:border-forest-700 focus:outline-none"
                />
                <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="rounded-lg border border-line px-3 py-2 text-xs"
                >
                    <option value="">Semua Kategori</option>
                    {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                            {c.name}
                        </option>
                    ))}
                </select>
                <select
                    value={regencyId}
                    onChange={(e) => setRegencyId(e.target.value)}
                    className="rounded-lg border border-line px-3 py-2 text-xs"
                >
                    <option value="">Semua Wilayah</option>
                    {regencies.map((r) => (
                        <option key={r.id} value={r.id}>
                            {r.name}
                        </option>
                    ))}
                </select>
                <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="rounded-lg border border-line px-3 py-2 text-xs"
                >
                    <option value="">Semua Status</option>
                    <option value="active">Aktif</option>
                    <option value="temporarily_closed">Tutup Sementara</option>
                    <option value="inactive">Tidak Aktif</option>
                </select>
                <button
                    type="submit"
                    className="rounded-lg bg-forest-900 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-800"
                >
                    Terapkan Filter
                </button>
            </form>

            <div className="rounded-xl border border-line bg-surface p-4">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-line text-[11px] font-semibold text-ink-subtle uppercase">
                            <tr>
                                <th className="px-3 py-3">Fasilitas</th>
                                <th className="px-3 py-3">Kategori</th>
                                <th className="px-3 py-3">Wilayah</th>
                                <th className="px-3 py-3">Status</th>
                                <th className="px-3 py-3">Diperbarui</th>
                                <th className="px-3 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                            {locations.data.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-3 py-8 text-center text-ink-muted">
                                        Tidak ada lokasi yang sesuai dengan filter.
                                    </td>
                                </tr>
                            ) : (
                                locations.data.map((loc) => (
                                    <tr key={loc.id} className="hover:bg-canvas/50">
                                        <td className="px-3 py-3">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <p className="font-semibold text-ink">{loc.name}</p>
                                                {loc.is_demo ? <DemoBadge /> : null}
                                            </div>
                                            <p className="max-w-xs truncate text-[11px] text-ink-muted">
                                                {loc.address}
                                            </p>
                                        </td>
                                        <td className="px-3 py-3 text-ink-muted">{loc.category_name}</td>
                                        <td className="px-3 py-3 text-ink-muted">{loc.regency_name}</td>
                                        <td className="px-3 py-3">
                                            <LocationStatusBadge status={loc.status} />
                                        </td>
                                        <td className="px-3 py-3 text-ink-subtle">{formatShortDate(loc.updated_at)}</td>
                                        <td className="px-3 py-3 text-right">
                                            <div className="inline-flex gap-3">
                                                <Link
                                                    href={`/admin/locations/${loc.slug}/edit`}
                                                    className="font-semibold text-forest-800 hover:underline"
                                                >
                                                    Edit
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(loc)}
                                                    className="font-semibold text-red-700 hover:underline"
                                                >
                                                    Hapus
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <Pagination
                    currentPage={locations.current_page}
                    lastPage={locations.last_page}
                    total={locations.total}
                    prevUrl={locations.prev_page_url}
                    nextUrl={locations.next_page_url}
                />
            </div>
        </AdminLayout>
    );
}

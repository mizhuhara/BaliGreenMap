import { Head, router, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import { CATEGORY_ICON_OPTIONS, CategoryIcon } from '../../components/CategoryIcon';
import { AdminLayout } from '../../layouts/AdminLayout';

interface CategoryRow {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    icon_name: string;
    marker_color: string;
    sort_order: number;
    is_active: boolean;
    locations_count: number;
}

export default function Categories({ categories }: { categories: CategoryRow[] }) {
    const [editing, setEditing] = useState<CategoryRow | null>(null);
    const form = useForm({
        name: '',
        description: '',
        icon_name: 'leaf',
        marker_color: '#2D6A4F',
        sort_order: 0,
        is_active: true,
    });

    function startEdit(cat: CategoryRow) {
        setEditing(cat);
        form.setData({
            name: cat.name,
            description: cat.description ?? '',
            icon_name: cat.icon_name,
            marker_color: cat.marker_color,
            sort_order: cat.sort_order,
            is_active: cat.is_active,
        });
    }

    function resetForm() {
        setEditing(null);
        form.reset();
    }

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (editing) {
            form.put(`/admin/categories/${editing.slug}`, {
                onSuccess: () => resetForm(),
            });
        } else {
            form.post('/admin/categories', {
                onSuccess: () => resetForm(),
            });
        }
    }

    function handleDelete(cat: CategoryRow) {
        if (!window.confirm(`Hapus kategori "${cat.name}"?`)) return;
        router.delete(`/admin/categories/${cat.slug}`);
    }

    return (
        <AdminLayout
            title="Kategori Fasilitas"
            subtitle="Kelola kategori dinamis beserta warna dan ikon marker pada peta Bali."
        >
            <Head title="Kelola Kategori — Bali Green Map" />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <form
                    onSubmit={handleSubmit}
                    className="h-fit space-y-4 rounded-xl border border-line bg-surface p-5 lg:col-span-4"
                >
                    <h2 className="text-sm font-bold text-ink">
                        {editing ? `Edit: ${editing.name}` : 'Tambah Kategori Baru'}
                    </h2>

                    <div>
                        <label className="block text-xs font-semibold text-ink">Nama Kategori *</label>
                        <input
                            type="text"
                            required
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            className="mt-1 block w-full rounded-lg border border-line px-3 py-2 text-xs focus:border-forest-700 focus:outline-none"
                        />
                        {form.errors.name ? <p className="mt-1 text-[11px] text-red-700">{form.errors.name}</p> : null}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-ink">Deskripsi</label>
                        <textarea
                            rows={2}
                            value={form.data.description}
                            onChange={(e) => form.setData('description', e.target.value)}
                            className="mt-1 block w-full rounded-lg border border-line px-3 py-2 text-xs focus:border-forest-700 focus:outline-none"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-ink">Ikon</label>
                            <select
                                value={form.data.icon_name}
                                onChange={(e) => form.setData('icon_name', e.target.value)}
                                className="mt-1 block w-full rounded-lg border border-line px-2.5 py-2 text-xs focus:border-forest-700 focus:outline-none"
                            >
                                {CATEGORY_ICON_OPTIONS.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-ink">Warna Marker</label>
                            <div className="mt-1 flex items-center gap-2">
                                <input
                                    type="color"
                                    value={form.data.marker_color}
                                    onChange={(e) => form.setData('marker_color', e.target.value)}
                                    className="h-8 w-10 cursor-pointer rounded border border-line"
                                />
                                <input
                                    type="text"
                                    value={form.data.marker_color}
                                    onChange={(e) => form.setData('marker_color', e.target.value)}
                                    className="w-full rounded-lg border border-line px-2 py-1.5 font-mono text-xs"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-ink">Urutan</label>
                            <input
                                type="number"
                                value={form.data.sort_order}
                                onChange={(e) => form.setData('sort_order', Number(e.target.value))}
                                className="mt-1 block w-full rounded-lg border border-line px-3 py-2 font-mono text-xs"
                            />
                        </div>
                        <label className="mt-5 flex cursor-pointer items-center gap-2 text-xs text-ink-muted">
                            <input
                                type="checkbox"
                                checked={form.data.is_active}
                                onChange={(e) => form.setData('is_active', e.target.checked)}
                                className="h-4 w-4 rounded border-line text-forest-800"
                            />
                            Aktif
                        </label>
                    </div>

                    <div className="flex gap-2 pt-2">
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="flex-1 rounded-lg bg-forest-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-forest-800 disabled:opacity-60"
                        >
                            {editing ? 'Simpan Perubahan' : 'Tambah Kategori'}
                        </button>
                        {editing ? (
                            <button
                                type="button"
                                onClick={resetForm}
                                className="rounded-lg border border-line px-3 py-2 text-xs font-medium text-ink-muted"
                            >
                                Batal
                            </button>
                        ) : null}
                    </div>
                </form>

                <div className="overflow-hidden rounded-xl border border-line bg-surface lg:col-span-8">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-line bg-canvas text-[11px] font-semibold text-ink-subtle uppercase">
                                <tr>
                                    <th className="px-4 py-3">Kategori</th>
                                    <th className="px-4 py-3">Lokasi</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-line">
                                {categories.map((cat) => (
                                    <tr key={cat.id} className="hover:bg-canvas/50">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <span
                                                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white"
                                                    style={{ backgroundColor: cat.marker_color }}
                                                >
                                                    <CategoryIcon name={cat.icon_name} className="h-4 w-4" />
                                                </span>
                                                <div>
                                                    <p className="font-semibold text-ink">{cat.name}</p>
                                                    <p className="font-mono text-[10px] text-ink-subtle">{cat.slug}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 font-mono font-semibold text-ink">
                                            {cat.locations_count}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span
                                                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                                                    cat.is_active
                                                        ? 'bg-forest-100 text-forest-900'
                                                        : 'bg-neutral-100 text-neutral-600'
                                                }`}
                                            >
                                                {cat.is_active ? 'Aktif' : 'Nonaktif'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="inline-flex gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => startEdit(cat)}
                                                    className="font-semibold text-forest-800 hover:underline"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(cat)}
                                                    className="font-semibold text-red-700 hover:underline"
                                                >
                                                    Hapus
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}

import { Head, router, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import { AdminLayout } from '../../layouts/AdminLayout';
import type { AreaType } from '../../types';

interface RegencyRow {
    id: number;
    code: string;
    name: string;
    area_type: AreaType;
    slug: string;
    center_lat: string;
    center_lng: string;
    default_zoom: number;
    locations_count: number;
}

export default function Regencies({ regencies }: { regencies: RegencyRow[] }) {
    const [editing, setEditing] = useState<RegencyRow | null>(null);
    const form = useForm({
        code: '',
        name: '',
        area_type: 'kabupaten' as AreaType,
        center_lat: '-8.6704580',
        center_lng: '115.2126290',
        default_zoom: 11,
    });

    function startEdit(reg: RegencyRow) {
        setEditing(reg);
        form.setData({
            code: reg.code,
            name: reg.name,
            area_type: reg.area_type,
            center_lat: reg.center_lat,
            center_lng: reg.center_lng,
            default_zoom: reg.default_zoom,
        });
    }

    function resetForm() {
        setEditing(null);
        form.reset();
    }

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (editing) {
            form.put(`/admin/regencies/${editing.slug}`, { onSuccess: () => resetForm() });
        } else {
            form.post('/admin/regencies', { onSuccess: () => resetForm() });
        }
    }

    function handleDelete(reg: RegencyRow) {
        if (!window.confirm(`Hapus wilayah "${reg.name}"?`)) return;
        router.delete(`/admin/regencies/${reg.slug}`);
    }

    return (
        <AdminLayout
            title="Kabupaten / Kota Bali"
            subtitle="Kelola master data wilayah administratif dan titik pusat kamera peta."
        >
            <Head title="Kelola Kabupaten/Kota — Bali Green Map" />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <form
                    onSubmit={handleSubmit}
                    className="h-fit space-y-4 rounded-xl border border-line bg-surface p-5 lg:col-span-4"
                >
                    <h2 className="text-sm font-bold text-ink">
                        {editing ? `Edit: ${editing.name}` : 'Tambah Wilayah Baru'}
                    </h2>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-ink">Kode Wilayah *</label>
                            <input
                                type="text"
                                required
                                value={form.data.code}
                                onChange={(e) => form.setData('code', e.target.value)}
                                placeholder="51.xx"
                                className="mt-1 block w-full rounded-lg border border-line px-3 py-2 font-mono text-xs"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-ink">Jenis</label>
                            <select
                                value={form.data.area_type}
                                onChange={(e) => form.setData('area_type', e.target.value as AreaType)}
                                className="mt-1 block w-full rounded-lg border border-line px-2.5 py-2 text-xs"
                            >
                                <option value="kabupaten">Kabupaten</option>
                                <option value="kota">Kota</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-ink">Nama Kabupaten / Kota *</label>
                        <input
                            type="text"
                            required
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            className="mt-1 block w-full rounded-lg border border-line px-3 py-2 text-xs"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-ink">Center Lat *</label>
                            <input
                                type="text"
                                required
                                value={form.data.center_lat}
                                onChange={(e) => form.setData('center_lat', e.target.value)}
                                className="mt-1 block w-full rounded-lg border border-line px-3 py-2 font-mono text-xs"
                            />
                            {form.errors.center_lat ? (
                                <p className="mt-1 text-[11px] text-red-700">{form.errors.center_lat}</p>
                            ) : null}
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-ink">Center Lng *</label>
                            <input
                                type="text"
                                required
                                value={form.data.center_lng}
                                onChange={(e) => form.setData('center_lng', e.target.value)}
                                className="mt-1 block w-full rounded-lg border border-line px-3 py-2 font-mono text-xs"
                            />
                            {form.errors.center_lng ? (
                                <p className="mt-1 text-[11px] text-red-700">{form.errors.center_lng}</p>
                            ) : null}
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-ink">Zoom Default</label>
                        <input
                            type="number"
                            value={form.data.default_zoom}
                            onChange={(e) => form.setData('default_zoom', Number(e.target.value))}
                            className="mt-1 block w-full rounded-lg border border-line px-3 py-2 font-mono text-xs"
                        />
                    </div>

                    <div className="flex gap-2 pt-2">
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="flex-1 rounded-lg bg-forest-900 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-800 disabled:opacity-60"
                        >
                            {editing ? 'Simpan Perubahan' : 'Tambah Wilayah'}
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
                                    <th className="px-4 py-3">Kode</th>
                                    <th className="px-4 py-3">Wilayah</th>
                                    <th className="px-4 py-3">Koordinat Tengah</th>
                                    <th className="px-4 py-3">Lokasi</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-line">
                                {regencies.map((reg) => (
                                    <tr key={reg.id} className="hover:bg-canvas/50">
                                        <td className="px-4 py-3 font-mono font-semibold text-ink-subtle">
                                            {reg.code}
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="font-semibold text-ink">{reg.name}</p>
                                            <p className="text-[10px] text-ink-subtle uppercase">{reg.area_type}</p>
                                        </td>
                                        <td className="px-4 py-3 font-mono text-[11px] text-ink-muted">
                                            {reg.center_lat}, {reg.center_lng}
                                        </td>
                                        <td className="px-4 py-3 font-mono font-semibold text-ink">
                                            {reg.locations_count}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="inline-flex gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => startEdit(reg)}
                                                    className="font-semibold text-forest-800 hover:underline"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(reg)}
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

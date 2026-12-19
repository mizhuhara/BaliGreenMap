import { Head, Link, router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import { CategoryIcon } from '../components/CategoryIcon';
import { DemoBadge, LocationStatusBadge } from '../components/StatusBadge';
import { PublicLayout } from '../layouts/PublicLayout';
import { formatShortDate, type LocationStatus } from '../types';

interface HomeCategory {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    icon_name: string;
    marker_color: string;
    locations_count: number;
}

interface HomeLocation {
    id: number;
    name: string;
    slug: string;
    address: string;
    status: LocationStatus;
    is_demo: boolean;
    category_name: string;
    category_slug: string;
    marker_color: string;
    regency_name: string;
    primary_photo_url: string | null;
    updated_at: string;
}

interface HomeProps {
    stats: {
        locations: number;
        categories: number;
        regencies: number;
    };
    categories: HomeCategory[];
    latestLocations: HomeLocation[];
}

export default function Home({ stats, categories, latestLocations }: HomeProps) {
    const [search, setSearch] = useState('');

    function handleSearch(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const trimmed = search.trim();
        router.get(trimmed ? `/map?q=${encodeURIComponent(trimmed)}` : '/map');
    }

    return (
        <PublicLayout>
            <Head title="Bali Green Map — Discover. Explore. Protect Bali." />

            <section className="border-b border-line bg-surface">
                <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-20">
                    <div className="lg:col-span-7">
                        <span className="inline-flex items-center gap-2 rounded-md border border-forest-600/20 bg-forest-50 px-2.5 py-1 text-xs font-semibold text-forest-900">
                            <span className="h-1.5 w-1.5 rounded-full bg-forest-600" />
                            Discover. Explore. Protect Bali.
                        </span>
                        <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl lg:leading-[1.12]">
                            Temukan Fasilitas Ramah Lingkungan di Seluruh Bali
                        </h1>
                        <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-muted">
                            Bali Green Map memusatkan informasi lokasi bank sampah, pusat daur ulang, stasiun isi ulang
                            air minum, dan ruang terbuka hijau di 9 Kabupaten/Kota — gratis, terbuka, dan diperbarui
                            bersama masyarakat.
                        </p>

                        <form onSubmit={handleSearch} className="mt-7 flex max-w-xl flex-col gap-2 sm:flex-row">
                            <input
                                type="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari bank sampah, taman kota, atau daerah..."
                                className="flex-1 rounded-lg border border-line bg-canvas px-4 py-3 text-sm text-ink placeholder:text-ink-subtle focus:border-forest-700 focus:bg-surface focus:ring-2 focus:ring-forest-700/20 focus:outline-none"
                            />
                            <button
                                type="submit"
                                className="rounded-lg bg-forest-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-forest-800"
                            >
                                Cari di Peta
                            </button>
                        </form>

                        <div className="mt-5 flex flex-wrap items-center gap-3 text-xs">
                            <Link
                                href="/map"
                                className="font-semibold text-forest-800 underline-offset-4 hover:underline"
                            >
                                Buka Peta Interaktif →
                            </Link>
                            <span className="text-line">|</span>
                            <Link href="/contribute" className="font-medium text-ink-muted hover:text-forest-900">
                                Usulkan Lokasi Baru
                            </Link>
                            <span className="text-line">|</span>
                            <Link href="/track" className="font-medium text-ink-muted hover:text-forest-900">
                                Cek Status Usulan / Laporan
                            </Link>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
                        <div className="rounded-xl border border-line bg-canvas p-5">
                            <p className="text-xs font-medium text-ink-subtle">Fasilitas Aktif Terdaftar</p>
                            <p className="mt-2 font-mono text-3xl font-bold text-forest-900">{stats.locations}</p>
                            <p className="mt-1 text-[11px] text-ink-muted">
                                Terverifikasi dan siap diakses masyarakat.
                            </p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="rounded-xl border border-line bg-canvas p-5">
                                <p className="text-xs font-medium text-ink-subtle">Kategori</p>
                                <p className="mt-2 font-mono text-2xl font-bold text-forest-900">{stats.categories}</p>
                            </div>
                            <div className="rounded-xl border border-line bg-canvas p-5">
                                <p className="text-xs font-medium text-ink-subtle">Kab / Kota</p>
                                <p className="mt-2 font-mono text-2xl font-bold text-forest-900">{stats.regencies}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-ink">Kategori Fasilitas</h2>
                        <p className="mt-1 text-sm text-ink-muted">
                            Pilih kategori untuk menyaring titik lokasi langsung pada peta Bali.
                        </p>
                    </div>
                    <Link href="/map" className="text-xs font-semibold text-forest-800 hover:underline">
                        Lihat Semua di Peta →
                    </Link>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {categories.map((cat) => (
                        <Link
                            key={cat.id}
                            href={`/map?category=${encodeURIComponent(cat.slug)}`}
                            className="group rounded-xl border border-line bg-surface p-5 transition hover:border-forest-700"
                        >
                            <div className="flex items-center justify-between">
                                <span
                                    className="flex h-10 w-10 items-center justify-center rounded-lg text-white"
                                    style={{ backgroundColor: cat.marker_color }}
                                >
                                    <CategoryIcon name={cat.icon_name} className="h-5 w-5" />
                                </span>
                                <span className="font-mono text-xs font-semibold text-ink-subtle">
                                    {cat.locations_count} lokasi
                                </span>
                            </div>
                            <h3 className="mt-4 text-sm font-bold text-ink group-hover:text-forest-900">{cat.name}</h3>
                            {cat.description ? (
                                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                                    {cat.description}
                                </p>
                            ) : null}
                        </Link>
                    ))}
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-ink">Lokasi Terbaru</h2>
                        <p className="mt-1 text-sm text-ink-muted">
                            Fasilitas hijau yang baru ditambahkan atau diperbarui informasinya.
                        </p>
                    </div>
                    <Link href="/map" className="text-xs font-semibold text-forest-800 hover:underline">
                        Jelajahi Semua →
                    </Link>
                </div>

                {latestLocations.length === 0 ? (
                    <div className="mt-6 rounded-xl border border-dashed border-line bg-surface p-10 text-center">
                        <p className="text-sm font-semibold text-ink">Belum ada lokasi aktif yang terdaftar.</p>
                        <p className="mt-1 text-xs text-ink-muted">
                            Jadilah yang pertama mengusulkan fasilitas ramah lingkungan di wilayah Anda.
                        </p>
                        <Link
                            href="/contribute"
                            className="mt-4 inline-block rounded-lg bg-forest-900 px-4 py-2 text-xs font-semibold text-white"
                        >
                            Usulkan Lokasi
                        </Link>
                    </div>
                ) : (
                    <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {latestLocations.map((loc) => (
                            <Link
                                key={loc.id}
                                href={`/locations/${loc.slug}`}
                                className="group overflow-hidden rounded-xl border border-line bg-surface transition hover:border-forest-700"
                            >
                                <div className="relative h-44 w-full bg-forest-50">
                                    {loc.primary_photo_url ? (
                                        <img
                                            src={loc.primary_photo_url}
                                            alt={loc.name}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-forest-700/70">
                                            <span
                                                className="flex h-11 w-11 items-center justify-center rounded-full text-white"
                                                style={{ backgroundColor: loc.marker_color }}
                                            >
                                                <CategoryIcon name="leaf" className="h-5 w-5" />
                                            </span>
                                            <span className="text-[11px] font-medium">Foto belum tersedia</span>
                                        </div>
                                    )}
                                    {loc.is_demo ? (
                                        <div className="absolute top-3 left-3">
                                            <DemoBadge />
                                        </div>
                                    ) : null}
                                </div>
                                <div className="p-5">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="text-[11px] font-semibold text-forest-800">
                                            {loc.category_name}
                                        </span>
                                        <LocationStatusBadge status={loc.status} />
                                    </div>
                                    <h3 className="mt-2 text-base font-bold text-ink group-hover:text-forest-900">
                                        {loc.name}
                                    </h3>
                                    <p className="mt-1 line-clamp-2 text-xs text-ink-muted">{loc.address}</p>
                                    <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-[11px] text-ink-subtle">
                                        <span>{loc.regency_name}</span>
                                        <span>Diperbarui {formatShortDate(loc.updated_at)}</span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </section>

            <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
                <h2 className="text-2xl font-bold tracking-tight text-ink">Cara Kerja Platform</h2>
                <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
                    {[
                        {
                            step: '01',
                            title: 'Jelajahi Tanpa Login',
                            body: 'Cari fasilitas ramah lingkungan di seluruh Bali lewat peta interaktif, saring berdasarkan kategori dan kabupaten/kota, lalu buka petunjuk arah.',
                        },
                        {
                            step: '02',
                            title: 'Usulkan atau Laporkan',
                            body: 'Menemukan bank sampah baru atau jadwal yang sudah berubah? Kirim usulan atau laporan lengkap dengan koordinat dan foto bukti.',
                        },
                        {
                            step: '03',
                            title: 'Verifikasi & Publikasi',
                            body: 'Administrator memverifikasi setiap kontribusi masyarakat sebelum dipublikasikan. Pantau progresnya dengan Kode Lacak unik atau akun kontributor.',
                        },
                    ].map((item) => (
                        <div key={item.step} className="rounded-xl border border-line bg-surface p-6">
                            <span className="font-mono text-xs font-bold text-forest-700">{item.step}</span>
                            <h3 className="mt-2 text-base font-bold text-ink">{item.title}</h3>
                            <p className="mt-2 text-xs leading-relaxed text-ink-muted">{item.body}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 sm:px-6">
                <div className="rounded-2xl border border-forest-800 bg-forest-900 px-6 py-10 text-white sm:px-10 sm:py-12">
                    <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                        <div className="max-w-xl">
                            <h2 className="text-2xl font-bold tracking-tight">Bantu Lengkapi Peta Hijau Bali</h2>
                            <p className="mt-2 text-sm leading-relaxed text-forest-100">
                                Setiap usulan titik baru atau pembaruan informasi sangat berarti bagi masyarakat yang
                                ingin hidup lebih ramah lingkungan di Bali.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <Link
                                href="/contribute"
                                className="rounded-lg bg-surface px-5 py-2.5 text-sm font-semibold text-forest-950 transition hover:bg-forest-50"
                            >
                                Usulkan Lokasi Baru
                            </Link>
                            <Link
                                href="/track"
                                className="rounded-lg border border-white/30 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
                            >
                                Cek Status Kontribusi
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}

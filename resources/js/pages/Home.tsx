import { Head, Link, router, usePage } from '@inertiajs/react';
import type { SharedPageProps } from '../types';

interface HomeProps {
    stats: {
        locations: number;
        categories: number;
        regencies: number;
    };
}

export default function Home({ stats }: HomeProps) {
    const { auth } = usePage<SharedPageProps>().props;

    function handleLogout() {
        router.post('/logout');
    }

    return (
        <>
            <Head title="Bali Green Map — Discover. Explore. Protect Bali." />

            <div className="min-h-screen bg-canvas text-ink">
                <header className="border-b border-line bg-surface">
                    <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
                        <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-forest-900 text-sm font-bold text-white">
                                BG
                            </span>
                            <div>
                                <p className="text-sm font-bold tracking-tight text-forest-950">Bali Green Map</p>
                                <p className="text-xs text-ink-subtle">Discover. Explore. Protect Bali.</p>
                            </div>
                        </div>

                        <nav className="flex items-center gap-3">
                            {auth.user ? (
                                <>
                                    <span className="hidden text-xs font-medium text-ink-muted sm:inline">
                                        {auth.user.name} ({auth.user.is_admin ? 'Administrator' : 'Kontributor'})
                                    </span>
                                    {auth.user.is_admin ? (
                                        <Link
                                            href="/admin"
                                            className="rounded-lg bg-forest-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-forest-800"
                                        >
                                            Dashboard Admin
                                        </Link>
                                    ) : null}
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="rounded-lg border border-line bg-surface px-3.5 py-2 text-xs font-medium text-ink-muted transition hover:border-forest-700 hover:text-ink"
                                    >
                                        Keluar
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link
                                        href="/login"
                                        className="rounded-lg border border-line bg-surface px-3.5 py-2 text-xs font-medium text-ink transition hover:border-forest-700"
                                    >
                                        Masuk
                                    </Link>
                                    <Link
                                        href="/register"
                                        className="rounded-lg bg-forest-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-forest-800"
                                    >
                                        Daftar Kontributor
                                    </Link>
                                </>
                            )}
                        </nav>
                    </div>
                </header>

                <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
                    <div className="max-w-2xl">
                        <span className="inline-flex items-center rounded-md bg-forest-100 px-2.5 py-1 text-xs font-semibold text-forest-900">
                            Fondasi Sistem Aktif · Provinsi Bali
                        </span>
                        <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                            Peta Fasilitas Publik &amp; Ramah Lingkungan di Seluruh Bali
                        </h1>
                        <p className="mt-3 text-base leading-relaxed text-ink-muted">
                            Temukan bank sampah, pusat daur ulang, stasiun isi ulang air minum, serta ruang terbuka
                            hijau terdekat, dan ikut berpartisipasi menjaga akurasi informasi lingkungan Bali.
                        </p>
                    </div>

                    <section className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="rounded-xl border border-line bg-surface p-5">
                            <p className="text-xs font-medium text-ink-subtle">Lokasi Aktif Terdaftar</p>
                            <p className="mt-2 font-mono text-2xl font-bold text-forest-900">{stats.locations}</p>
                        </div>
                        <div className="rounded-xl border border-line bg-surface p-5">
                            <p className="text-xs font-medium text-ink-subtle">Kategori Fasilitas Hijau</p>
                            <p className="mt-2 font-mono text-2xl font-bold text-forest-900">{stats.categories}</p>
                        </div>
                        <div className="rounded-xl border border-line bg-surface p-5">
                            <p className="text-xs font-medium text-ink-subtle">Cakupan Kabupaten / Kota</p>
                            <p className="mt-2 font-mono text-2xl font-bold text-forest-900">{stats.regencies}</p>
                        </div>
                    </section>
                </main>
            </div>
        </>
    );
}

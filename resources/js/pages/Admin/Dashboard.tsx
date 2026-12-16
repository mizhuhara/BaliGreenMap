import { Head, Link, router, usePage } from '@inertiajs/react';
import type { SharedPageProps } from '../../types';

interface DashboardProps {
    stats: {
        total_locations: number;
        total_categories: number;
        pending_submissions: number;
        pending_reports: number;
    };
}

export default function Dashboard({ stats }: DashboardProps) {
    const { auth } = usePage<SharedPageProps>().props;

    function handleLogout() {
        router.post('/logout');
    }

    return (
        <>
            <Head title="Dashboard Administrator — Bali Green Map" />

            <div className="flex min-h-screen bg-canvas text-ink">
                <aside className="hidden w-64 shrink-0 border-r border-line bg-surface p-5 md:flex md:flex-col md:justify-between">
                    <div>
                        <Link href="/" className="flex items-center gap-2.5">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest-900 text-xs font-bold text-white">
                                BG
                            </span>
                            <div>
                                <p className="text-sm font-bold text-forest-950">Bali Green Map</p>
                                <p className="text-[11px] text-ink-subtle">Panel Administrator</p>
                            </div>
                        </Link>

                        <nav className="mt-8 space-y-1">
                            <Link
                                href="/admin"
                                className="block rounded-lg bg-forest-100 px-3 py-2 text-xs font-semibold text-forest-900"
                            >
                                Ringkasan Statistik
                            </Link>
                            <Link
                                href="/"
                                className="block rounded-lg px-3 py-2 text-xs font-medium text-ink-muted transition hover:bg-canvas hover:text-ink"
                            >
                                Lihat Beranda Publik
                            </Link>
                        </nav>
                    </div>

                    <div className="border-t border-line pt-4">
                        <p className="truncate text-xs font-semibold text-ink">{auth.user?.name}</p>
                        <p className="truncate text-[11px] text-ink-subtle">{auth.user?.email}</p>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="mt-3 w-full rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink-muted transition hover:border-red-700 hover:text-red-700"
                        >
                            Keluar Sesi
                        </button>
                    </div>
                </aside>

                <div className="flex-1 p-6 sm:p-8">
                    <div className="flex items-center justify-between border-b border-line pb-5">
                        <div>
                            <h1 className="text-xl font-bold tracking-tight text-ink">Dashboard Administrator</h1>
                            <p className="mt-1 text-xs text-ink-muted">
                                Ringkasan master lokasi, kategori, usulan masyarakat, dan laporan fasilitas Bali.
                            </p>
                        </div>
                        <Link
                            href="/"
                            className="rounded-lg border border-line bg-surface px-3.5 py-2 text-xs font-medium text-ink md:hidden"
                        >
                            Beranda
                        </Link>
                    </div>

                    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-xl border border-line bg-surface p-5">
                            <p className="text-xs font-medium text-ink-subtle">Total Lokasi</p>
                            <p className="mt-2 font-mono text-2xl font-bold text-forest-900">{stats.total_locations}</p>
                        </div>
                        <div className="rounded-xl border border-line bg-surface p-5">
                            <p className="text-xs font-medium text-ink-subtle">Total Kategori</p>
                            <p className="mt-2 font-mono text-2xl font-bold text-forest-900">
                                {stats.total_categories}
                            </p>
                        </div>
                        <div className="rounded-xl border border-line bg-surface p-5">
                            <p className="text-xs font-medium text-ink-subtle">Usulan Menunggu Verifikasi</p>
                            <p className="mt-2 font-mono text-2xl font-bold text-earth-600">
                                {stats.pending_submissions}
                            </p>
                        </div>
                        <div className="rounded-xl border border-line bg-surface p-5">
                            <p className="text-xs font-medium text-ink-subtle">Laporan Menunggu</p>
                            <p className="mt-2 font-mono text-2xl font-bold text-earth-600">{stats.pending_reports}</p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

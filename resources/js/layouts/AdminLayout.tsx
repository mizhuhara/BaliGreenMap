import { Link, router, usePage } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';
import type { SharedPageProps } from '../types';

interface AdminLayoutProps {
    title: string;
    subtitle?: string;
    actions?: ReactNode;
    children: ReactNode;
}

const ADMIN_NAV = [
    { href: '/admin', label: 'Dashboard' },
    { href: '/admin/locations', label: 'Kelola Lokasi' },
    { href: '/admin/categories', label: 'Kategori Fasilitas' },
    { href: '/admin/regencies', label: 'Kabupaten / Kota' },
    { href: '/admin/submissions', label: 'Verifikasi Usulan' },
    { href: '/admin/reports', label: 'Laporan Warga' },
    { href: '/admin/activity-logs', label: 'Riwayat Aktivitas' },
];

export function AdminLayout({ title, subtitle, actions, children }: AdminLayoutProps) {
    const page = usePage<SharedPageProps>();
    const { auth, status } = page.props;
    const currentUrl = page.url.split('?')[0];
    const [sidebarOpen, setSidebarOpen] = useState(false);

    function handleLogout() {
        router.post('/logout');
    }

    function isActive(href: string) {
        if (href === '/admin') return currentUrl === '/admin';
        return currentUrl.startsWith(href);
    }

    return (
        <div className="flex min-h-screen bg-canvas text-ink">
            {sidebarOpen ? (
                <div
                    className="fixed inset-0 z-40 bg-ink/40 md:hidden"
                    onClick={() => setSidebarOpen(false)}
                    aria-hidden="true"
                />
            ) : null}

            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col justify-between border-r border-line bg-surface p-5 transition-transform md:sticky md:top-0 md:h-screen md:translate-x-0 ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <div>
                    <Link href="/admin" className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest-900 text-xs font-bold text-white">
                            BG
                        </span>
                        <div className="leading-tight">
                            <p className="text-sm font-bold text-forest-950">Bali Green Map</p>
                            <p className="text-[11px] text-ink-subtle">Panel Administrator</p>
                        </div>
                    </Link>

                    <nav className="mt-7 space-y-1" aria-label="Menu administrator">
                        {ADMIN_NAV.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setSidebarOpen(false)}
                                className={`block rounded-lg px-3 py-2 text-xs font-medium transition ${
                                    isActive(item.href)
                                        ? 'bg-forest-100 font-semibold text-forest-900'
                                        : 'text-ink-muted hover:bg-canvas hover:text-ink'
                                }`}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                    <div className="mt-6 border-t border-line pt-4">
                        <Link
                            href="/map"
                            className="block rounded-lg px-3 py-2 text-xs font-medium text-ink-muted transition hover:bg-canvas hover:text-forest-900"
                        >
                            Buka Peta Publik ↗
                        </Link>
                        <Link
                            href="/"
                            className="block rounded-lg px-3 py-2 text-xs font-medium text-ink-muted transition hover:bg-canvas hover:text-forest-900"
                        >
                            Lihat Beranda ↗
                        </Link>
                    </div>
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

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line bg-surface/95 px-4 backdrop-blur-xs sm:px-6">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            className="rounded-lg border border-line p-2 text-ink-muted md:hidden"
                            aria-label="Buka menu sidebar"
                        >
                            <svg
                                className="h-4 w-4"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={2}
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </button>
                        <div className="min-w-0">
                            <h1 className="truncate text-base font-bold tracking-tight text-ink sm:text-lg">{title}</h1>
                            {subtitle ? (
                                <p className="hidden truncate text-xs text-ink-muted sm:block">{subtitle}</p>
                            ) : null}
                        </div>
                    </div>
                    {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
                </header>

                <main className="flex-1 p-4 sm:p-6 lg:p-8">
                    {status ? (
                        <div
                            role="status"
                            className="mb-5 rounded-lg border border-forest-600/30 bg-forest-50 px-4 py-3 text-xs font-medium text-forest-900"
                        >
                            {status}
                        </div>
                    ) : null}
                    {children}
                </main>
            </div>
        </div>
    );
}

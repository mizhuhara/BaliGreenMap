import { Link, router, usePage } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';
import type { SharedPageProps } from '../types';

interface PublicLayoutProps {
    children: ReactNode;
    fullBleed?: boolean;
}

export function PublicLayout({ children, fullBleed = false }: PublicLayoutProps) {
    const { auth, status } = usePage<SharedPageProps>().props;
    const [mobileOpen, setMobileOpen] = useState(false);

    function handleLogout() {
        router.post('/logout');
    }

    const navLinks = [
        { href: '/', label: 'Beranda' },
        { href: '/map', label: 'Peta Interaktif' },
        { href: '/contribute', label: 'Usulkan Lokasi' },
        { href: '/track', label: 'Cek Status' },
    ];

    return (
        <div className="flex min-h-screen flex-col bg-canvas text-ink">
            <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur-xs">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
                    <Link href="/" className="flex shrink-0 items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-forest-900 text-xs font-bold tracking-tight text-white">
                            BG
                        </span>
                        <div className="leading-tight">
                            <p className="text-sm font-bold tracking-tight text-forest-950">Bali Green Map</p>
                            <p className="hidden text-[11px] text-ink-subtle sm:block">
                                Discover. Explore. Protect Bali.
                            </p>
                        </div>
                    </Link>

                    <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
                        {navLinks.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="rounded-lg px-3 py-2 text-xs font-medium text-ink-muted transition hover:bg-forest-50 hover:text-forest-900"
                            >
                                {item.label}
                            </Link>
                        ))}
                        {auth.user && !auth.user.is_admin ? (
                            <Link
                                href="/my-contributions"
                                className="rounded-lg px-3 py-2 text-xs font-medium text-ink-muted transition hover:bg-forest-50 hover:text-forest-900"
                            >
                                Kontribusi Saya
                            </Link>
                        ) : null}
                    </nav>

                    <div className="hidden items-center gap-2.5 md:flex">
                        {auth.user ? (
                            <>
                                {auth.user.is_admin ? (
                                    <Link
                                        href="/admin"
                                        className="rounded-lg bg-forest-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-forest-800"
                                    >
                                        Dashboard Admin
                                    </Link>
                                ) : (
                                    <span className="text-xs font-medium text-ink-muted">{auth.user.name}</span>
                                )}
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="rounded-lg border border-line bg-surface px-3 py-2 text-xs font-medium text-ink-muted transition hover:border-forest-700 hover:text-ink"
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
                                    href="/contribute"
                                    className="rounded-lg bg-forest-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-forest-800"
                                >
                                    + Tambah Lokasi
                                </Link>
                            </>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={() => setMobileOpen((prev) => !prev)}
                        className="rounded-lg border border-line p-2 text-ink-muted md:hidden"
                        aria-label="Toggle menu navigasi"
                        aria-expanded={mobileOpen}
                    >
                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                            {mobileOpen ? (
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                            ) : (
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                            )}
                        </svg>
                    </button>
                </div>

                {mobileOpen ? (
                    <div className="border-t border-line bg-surface px-4 py-3 md:hidden">
                        <nav className="flex flex-col gap-1">
                            {navLinks.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setMobileOpen(false)}
                                    className="rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-forest-50"
                                >
                                    {item.label}
                                </Link>
                            ))}
                            {auth.user && !auth.user.is_admin ? (
                                <Link
                                    href="/my-contributions"
                                    onClick={() => setMobileOpen(false)}
                                    className="rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-forest-50"
                                >
                                    Kontribusi Saya
                                </Link>
                            ) : null}
                            <div className="mt-2 flex gap-2 border-t border-line pt-3">
                                {auth.user ? (
                                    <>
                                        {auth.user.is_admin ? (
                                            <Link
                                                href="/admin"
                                                className="flex-1 rounded-lg bg-forest-900 px-3 py-2 text-center text-xs font-semibold text-white"
                                            >
                                                Dashboard Admin
                                            </Link>
                                        ) : null}
                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className="flex-1 rounded-lg border border-line px-3 py-2 text-xs font-medium text-ink"
                                        >
                                            Keluar
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <Link
                                            href="/login"
                                            className="flex-1 rounded-lg border border-line px-3 py-2 text-center text-xs font-medium text-ink"
                                        >
                                            Masuk
                                        </Link>
                                        <Link
                                            href="/register"
                                            className="flex-1 rounded-lg bg-forest-900 px-3 py-2 text-center text-xs font-semibold text-white"
                                        >
                                            Daftar
                                        </Link>
                                    </>
                                )}
                            </div>
                        </nav>
                    </div>
                ) : null}
            </header>

            {status && !fullBleed ? (
                <div className="mx-auto mt-4 w-full max-w-7xl px-4 sm:px-6">
                    <div
                        role="status"
                        className="rounded-lg border border-forest-600/30 bg-forest-50 px-4 py-3 text-xs font-medium text-forest-900"
                    >
                        {status}
                    </div>
                </div>
            ) : null}

            <main className={fullBleed ? 'flex-1' : 'flex-1'}>{children}</main>

            {!fullBleed ? (
                <footer className="mt-16 border-t border-line bg-surface">
                    <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
                        <div>
                            <div className="flex items-center gap-2.5">
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest-900 text-xs font-bold text-white">
                                    BG
                                </span>
                                <span className="text-sm font-bold text-forest-950">Bali Green Map</span>
                            </div>
                            <p className="mt-3 max-w-sm text-xs leading-relaxed text-ink-muted">
                                Platform informasi geografis terbuka untuk menemukan fasilitas publik, pengelolaan
                                sampah, daur ulang, dan ruang terbuka hijau di seluruh Provinsi Bali.
                            </p>
                        </div>

                        <div>
                            <p className="text-xs font-semibold tracking-wide text-ink uppercase">Navigasi</p>
                            <ul className="mt-3 space-y-2 text-xs text-ink-muted">
                                <li>
                                    <Link href="/map" className="hover:text-forest-900">
                                        Peta Interaktif Bali
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/contribute" className="hover:text-forest-900">
                                        Usulkan Lokasi Baru
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/track" className="hover:text-forest-900">
                                        Lacak Status Usulan &amp; Laporan
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/register" className="hover:text-forest-900">
                                        Daftar Akun Kontributor
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        <div>
                            <p className="text-xs font-semibold tracking-wide text-ink uppercase">
                                Prinsip Data Terbuka
                            </p>
                            <p className="mt-3 text-xs leading-relaxed text-ink-muted">
                                Menggunakan peta open-source (OpenFreeMap / OpenStreetMap) tanpa API berbayar. Lokasi
                                berlabel <span className="font-semibold text-earth-600">DATA DEMO</span> merupakan
                                contoh awal untuk demonstrasi sistem dan akan diverifikasi bertahap.
                            </p>
                        </div>
                    </div>
                    <div className="border-t border-line py-4 text-center text-[11px] text-ink-subtle">
                        © {new Date().getFullYear()} Bali Green Map — Discover. Explore. Protect Bali.
                    </div>
                </footer>
            ) : null}
        </div>
    );
}

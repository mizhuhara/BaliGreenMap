import { Head, Link, useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';
import type { SharedPageProps } from '../../types';

export default function Login() {
    const { status } = usePage<SharedPageProps>().props;
    const form = useForm({
        email: '',
        password: '',
        remember: false,
    });

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post('/login', {
            onFinish: () => form.reset('password'),
        });
    }

    return (
        <>
            <Head title="Masuk — Bali Green Map" />

            <div className="flex min-h-screen flex-col justify-between bg-canvas px-4 py-8 sm:px-6">
                <header className="mx-auto flex w-full max-w-5xl items-center justify-between">
                    <Link href="/" className="flex items-center gap-2.5 text-forest-900">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-forest-900 text-sm font-bold text-white">
                            BG
                        </span>
                        <div>
                            <p className="text-sm font-bold tracking-tight">Bali Green Map</p>
                            <p className="text-xs text-ink-subtle">Discover. Explore. Protect Bali.</p>
                        </div>
                    </Link>

                    <Link
                        href="/"
                        className="rounded-lg border border-line bg-surface px-3.5 py-2 text-xs font-medium text-ink-muted transition hover:border-forest-700 hover:text-forest-900"
                    >
                        Kembali ke Beranda
                    </Link>
                </header>

                <main className="mx-auto my-10 w-full max-w-md">
                    <div className="rounded-xl border border-line bg-surface p-6 shadow-xs sm:p-8">
                        <div className="mb-6">
                            <span className="inline-block rounded-md bg-forest-100 px-2.5 py-1 text-xs font-semibold text-forest-900">
                                Portal Akun
                            </span>
                            <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink">Masuk ke Bali Green Map</h1>
                            <p className="mt-1.5 text-sm text-ink-muted">
                                Masuk sebagai kontributor untuk memantau usulan lokasi atau sebagai administrator.
                            </p>
                        </div>

                        {status ? (
                            <div
                                role="status"
                                className="mb-5 rounded-lg border border-forest-600/30 bg-forest-50 px-3.5 py-2.5 text-xs font-medium text-forest-900"
                            >
                                {status}
                            </div>
                        ) : null}

                        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                            <div>
                                <label htmlFor="email" className="block text-xs font-semibold text-ink">
                                    Alamat Email
                                </label>
                                <input
                                    id="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    value={form.data.email}
                                    onChange={(e) => form.setData('email', e.target.value)}
                                    placeholder="nama@email.com"
                                    className="mt-1.5 block w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-forest-700 focus:ring-2 focus:ring-forest-700/20 focus:outline-none"
                                />
                                {form.errors.email ? (
                                    <p className="mt-1.5 text-xs font-medium text-red-700">{form.errors.email}</p>
                                ) : null}
                            </div>

                            <div>
                                <label htmlFor="password" className="block text-xs font-semibold text-ink">
                                    Kata Sandi
                                </label>
                                <input
                                    id="password"
                                    type="password"
                                    autoComplete="current-password"
                                    required
                                    value={form.data.password}
                                    onChange={(e) => form.setData('password', e.target.value)}
                                    placeholder="Masukkan kata sandi"
                                    className="mt-1.5 block w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-forest-700 focus:ring-2 focus:ring-forest-700/20 focus:outline-none"
                                />
                                {form.errors.password ? (
                                    <p className="mt-1.5 text-xs font-medium text-red-700">{form.errors.password}</p>
                                ) : null}
                            </div>

                            <div className="flex items-center justify-between pt-1">
                                <label className="flex cursor-pointer items-center gap-2 text-xs text-ink-muted">
                                    <input
                                        type="checkbox"
                                        checked={form.data.remember}
                                        onChange={(e) => form.setData('remember', e.target.checked)}
                                        className="h-4 w-4 rounded border-line text-forest-800 focus:ring-forest-700"
                                    />
                                    Ingat perangkat ini
                                </label>
                            </div>

                            <button
                                type="submit"
                                disabled={form.processing}
                                className="w-full rounded-lg bg-forest-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-800 focus:ring-2 focus:ring-forest-700/30 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {form.processing ? 'Memverifikasi...' : 'Masuk'}
                            </button>
                        </form>

                        <p className="mt-6 border-t border-line pt-5 text-center text-xs text-ink-muted">
                            Belum memiliki akun kontributor?{' '}
                            <Link href="/register" className="font-semibold text-forest-800 hover:underline">
                                Daftar Akun Warga
                            </Link>
                        </p>
                    </div>
                </main>

                <footer className="mx-auto w-full max-w-5xl text-center text-xs text-ink-subtle">
                    Bali Green Map — Platform Informasi Geografis Fasilitas Hijau &amp; Publik Bali
                </footer>
            </div>
        </>
    );
}

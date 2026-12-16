import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

export default function Register() {
    const form = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post('/register', {
            onFinish: () => form.reset('password', 'password_confirmation'),
        });
    }

    return (
        <>
            <Head title="Daftar Kontributor — Bali Green Map" />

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
                        href="/login"
                        className="rounded-lg border border-line bg-surface px-3.5 py-2 text-xs font-medium text-ink-muted transition hover:border-forest-700 hover:text-forest-900"
                    >
                        Sudah Punya Akun
                    </Link>
                </header>

                <main className="mx-auto my-10 w-full max-w-md">
                    <div className="rounded-xl border border-line bg-surface p-6 shadow-xs sm:p-8">
                        <div className="mb-6">
                            <span className="inline-block rounded-md bg-forest-100 px-2.5 py-1 text-xs font-semibold text-forest-900">
                                Kontribusi Masyarakat
                            </span>
                            <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink">Daftar Akun Kontributor</h1>
                            <p className="mt-1.5 text-sm text-ink-muted">
                                Simpan riwayat usulan titik fasilitas hijau dan pantau laporan Anda di seluruh Bali.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                            <div>
                                <label htmlFor="name" className="block text-xs font-semibold text-ink">
                                    Nama Lengkap
                                </label>
                                <input
                                    id="name"
                                    type="text"
                                    autoComplete="name"
                                    required
                                    value={form.data.name}
                                    onChange={(e) => form.setData('name', e.target.value)}
                                    placeholder="Contoh: Ni Luh Putu Sari"
                                    className="mt-1.5 block w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-forest-700 focus:ring-2 focus:ring-forest-700/20 focus:outline-none"
                                />
                                {form.errors.name ? (
                                    <p className="mt-1.5 text-xs font-medium text-red-700">{form.errors.name}</p>
                                ) : null}
                            </div>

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
                                    autoComplete="new-password"
                                    required
                                    value={form.data.password}
                                    onChange={(e) => form.setData('password', e.target.value)}
                                    placeholder="Minimal 8 karakter"
                                    className="mt-1.5 block w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-forest-700 focus:ring-2 focus:ring-forest-700/20 focus:outline-none"
                                />
                                {form.errors.password ? (
                                    <p className="mt-1.5 text-xs font-medium text-red-700">{form.errors.password}</p>
                                ) : null}
                            </div>

                            <div>
                                <label htmlFor="password_confirmation" className="block text-xs font-semibold text-ink">
                                    Konfirmasi Kata Sandi
                                </label>
                                <input
                                    id="password_confirmation"
                                    type="password"
                                    autoComplete="new-password"
                                    required
                                    value={form.data.password_confirmation}
                                    onChange={(e) => form.setData('password_confirmation', e.target.value)}
                                    placeholder="Ulangi kata sandi"
                                    className="mt-1.5 block w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-forest-700 focus:ring-2 focus:ring-forest-700/20 focus:outline-none"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={form.processing}
                                className="w-full rounded-lg bg-forest-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-800 focus:ring-2 focus:ring-forest-700/30 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {form.processing ? 'Mendaftarkan Akun...' : 'Buat Akun Kontributor'}
                            </button>
                        </form>
                    </div>
                </main>

                <footer className="mx-auto w-full max-w-5xl text-center text-xs text-ink-subtle">
                    Anda tetap dapat menjelajahi peta dan mengirim usulan dengan Kode Lacak tanpa membuat akun.
                </footer>
            </div>
        </>
    );
}

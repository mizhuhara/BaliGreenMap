import { Head, Link } from '@inertiajs/react';

interface Props {
    error: {
        status: number;
        message: string;
    };
}

export default function Error({ error }: Props) {
    return (
        <>
            <Head title={`${error.status} — Bali Green Map`} />
            <div className="flex min-h-screen items-center justify-center bg-canvas px-6 text-ink">
                <main className="max-w-md rounded-xl border border-line bg-surface p-8 text-center shadow-xs">
                    <span className="inline-block rounded-md bg-earth-100 px-2.5 py-1 font-mono text-xs font-semibold text-earth-600">
                        HTTP {error.status}
                    </span>
                    <h1 className="mt-3 text-lg font-bold text-ink">{error.message}</h1>
                    <Link
                        href="/"
                        className="mt-6 inline-block rounded-lg bg-forest-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-forest-800"
                    >
                        Kembali ke Beranda
                    </Link>
                </main>
            </div>
        </>
    );
}

import { Link } from '@inertiajs/react';

interface PaginationProps {
    currentPage: number;
    lastPage: number;
    total: number;
    prevUrl: string | null;
    nextUrl: string | null;
}

export function Pagination({ currentPage, lastPage, total, prevUrl, nextUrl }: PaginationProps) {
    if (lastPage <= 1) return null;

    return (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-line pt-4 text-xs text-ink-muted sm:flex-row">
            <p>
                Halaman <span className="font-mono font-semibold text-ink">{currentPage}</span> dari{' '}
                <span className="font-mono font-semibold text-ink">{lastPage}</span> ({total} data)
            </p>
            <div className="flex items-center gap-2">
                {prevUrl ? (
                    <Link
                        href={prevUrl}
                        preserveScroll
                        className="rounded-lg border border-line bg-surface px-3 py-1.5 font-medium text-ink transition hover:border-forest-700"
                    >
                        Sebelumnya
                    </Link>
                ) : (
                    <span className="cursor-not-allowed rounded-lg border border-line bg-canvas px-3 py-1.5 text-ink-subtle">
                        Sebelumnya
                    </span>
                )}
                {nextUrl ? (
                    <Link
                        href={nextUrl}
                        preserveScroll
                        className="rounded-lg border border-line bg-surface px-3 py-1.5 font-medium text-ink transition hover:border-forest-700"
                    >
                        Berikutnya
                    </Link>
                ) : (
                    <span className="cursor-not-allowed rounded-lg border border-line bg-canvas px-3 py-1.5 text-ink-subtle">
                        Berikutnya
                    </span>
                )}
            </div>
        </div>
    );
}

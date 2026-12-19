interface CategoryIconProps {
    name: string;
    className?: string;
}

export function CategoryIcon({ name, className = 'h-4 w-4' }: CategoryIconProps) {
    const props = {
        className,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round' as const,
        strokeLinejoin: 'round' as const,
        'aria-hidden': true,
    };

    switch (name) {
        case 'recycle':
            return (
                <svg {...props}>
                    <path d="M7 19H4.815a1.83 1.83 0 0 1-1.57-.881 1.785 1.785 0 0 1-.004-1.784L7.196 9.5" />
                    <path d="M11 19h8.2a1.8 1.8 0 0 0 1.55-.89l.04-.07a1.8 1.8 0 0 0 0-1.82l-1.92-3.32" />
                    <path d="M14 16l-3 3 3 3" />
                    <path d="M8.293 13.596 7.196 9.5 3.1 10.598" />
                    <path d="m9.344 5.811 1.093-1.892A1.83 1.83 0 0 1 11.985 3a1.784 1.784 0 0 1 1.546.888l3.943 6.843" />
                    <path d="m13.378 9.633 4.096 1.098 1.097-4.096" />
                </svg>
            );
        case 'collection':
            return (
                <svg {...props}>
                    <path d="M3 6h18" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                    <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    <line x1="10" x2="10" y1="11" y2="17" />
                    <line x1="14" x2="14" y1="11" y2="17" />
                </svg>
            );
        case 'refresh':
            return (
                <svg {...props}>
                    <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
                    <path d="M21 3v5h-5" />
                    <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
                    <path d="M8 16H3v5" />
                </svg>
            );
        case 'trees':
            return (
                <svg {...props}>
                    <path d="M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z" />
                    <path d="M7 16v6" />
                    <path d="M13 19v3" />
                    <path d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5" />
                </svg>
            );
        case 'park':
            return (
                <svg {...props}>
                    <path d="M12 22v-7" />
                    <path d="M8 15a4 4 0 1 1 8 0c0 1.657-1.343 3-3 3h-2c-1.657 0-3-1.343-3-3Z" />
                    <path d="M12 11a5 5 0 0 0-3.5-4.8" />
                    <path d="M4 22h16" />
                </svg>
            );
        case 'droplet':
            return (
                <svg {...props}>
                    <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z" />
                </svg>
            );
        case 'facility':
            return (
                <svg {...props}>
                    <path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
                </svg>
            );
        default:
            return (
                <svg {...props}>
                    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                    <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                </svg>
            );
    }
}

export const CATEGORY_ICON_OPTIONS = [
    { value: 'recycle', label: 'Daur Ulang / Bank Sampah' },
    { value: 'collection', label: 'Pengumpulan Sampah' },
    { value: 'refresh', label: 'Pusat Daur Ulang' },
    { value: 'trees', label: 'Ruang Terbuka Hijau' },
    { value: 'park', label: 'Taman Publik' },
    { value: 'droplet', label: 'Isi Ulang Air Minum' },
    { value: 'facility', label: 'Fasilitas Pengolahan' },
    { value: 'leaf', label: 'Ramah Lingkungan Lainnya' },
];

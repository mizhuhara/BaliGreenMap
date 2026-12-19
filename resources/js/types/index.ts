export type UserRole = 'admin' | 'contributor';
export type LocationStatus = 'active' | 'inactive' | 'temporarily_closed';
export type SubmissionStatus = 'pending' | 'approved' | 'rejected';
export type ReportStatus = 'pending' | 'in_review' | 'resolved' | 'rejected';
export type ReportType = 'inactive' | 'wrong_address' | 'wrong_info' | 'relocated' | 'wrong_photo' | 'other';
export type AreaType = 'kabupaten' | 'kota';

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    is_admin: boolean;
}

export interface SharedPageProps {
    name: string;
    status: string | null;
    auth: {
        user: AuthUser | null;
    };
    [key: string]: unknown;
}

export interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    prev_page_url: string | null;
    next_page_url: string | null;
}

export const LOCATION_STATUS_LABEL: Record<LocationStatus, string> = {
    active: 'Aktif',
    inactive: 'Tidak Aktif',
    temporarily_closed: 'Tutup Sementara',
};

export const SUBMISSION_STATUS_LABEL: Record<SubmissionStatus, string> = {
    pending: 'Menunggu',
    approved: 'Disetujui',
    rejected: 'Ditolak',
};

export const REPORT_STATUS_LABEL: Record<ReportStatus, string> = {
    pending: 'Menunggu',
    in_review: 'Sedang diperiksa',
    resolved: 'Selesai',
    rejected: 'Ditolak',
};

export const REPORT_TYPE_LABEL: Record<ReportType, string> = {
    inactive: 'Lokasi sudah tidak aktif',
    wrong_address: 'Alamat tidak sesuai',
    wrong_info: 'Informasi salah',
    relocated: 'Fasilitas sudah berpindah',
    wrong_photo: 'Foto tidak sesuai',
    other: 'Permasalahan lainnya',
};

export function formatShortDate(raw: string | null | undefined): string {
    if (!raw) return '—';
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return raw.slice(0, 10);
    return d.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

export type UserRole = 'admin' | 'contributor';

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

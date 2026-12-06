export type UserRole = 'teacher' | 'student';

export type User = {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    identity_number?: string | null;
    homeroom_class_code?: string | null;
    is_attendance_coordinator?: boolean;
    is_schedule_manager?: boolean;
    avatar?: string;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

export type Auth = {
    user: User;
};

export type Passkey = {
    id: number;
    name: string;
    authenticator: string | null;
    created_at_diff: string;
    last_used_at_diff: string | null;
};

export type TwoFactorSetupData = {
    svg: string;
    url: string;
};

export type TwoFactorSecretKey = {
    secretKey: string;
};

export type AttendanceStatus = 'present' | 'excused' | 'sick' | 'absent';

export type StudentSummary = {
    id: number;
    name: string;
    email: string;
    identity_number?: string | null;
};

export type ClassroomSummary = {
    id: number;
    teacher_id?: number;
    name: string;
    subject: string | null;
    class_code?: string | null;
    course_code?: string | null;
    credits?: number;
    room?: string | null;
    day_of_week?: string | null;
    start_time?: string | null;
    end_time?: string | null;
    schedule_slots?:
        | {
              day_of_week: string;
              start_time: string;
              end_time: string;
          }[]
        | null;
    code?: string;
    description?: string | null;
    students_count?: number;
    attendance_sessions_count?: number;
    open_sessions_count?: number;
    teacher?: {
        id: number;
        name: string;
        email?: string;
    };
};

export function formatClassroomOption(classroom: ClassroomSummary): string {
    const classCode = classroom.class_code?.trim();

    return classCode ? `${classroom.name} • ${classCode}` : classroom.name;
}

export type AttendanceRecordItem = {
    id?: number;
    status: AttendanceStatus;
    marked_by: 'teacher' | 'student';
    notes: string | null;
    checked_in_at: string | null;
};

export type ClassGroupItem = {
    class_code: string;
    students_count: number;
};

export type AttendanceSessionItem = {
    id: number;
    classroom_id?: number;
    class_code?: string | null;
    title: string;
    session_date: string;
    opens_at?: string | null;
    closes_at: string | null;
    is_open: boolean;
    is_currently_open?: boolean;
    notes?: string | null;
    records_count?: number;
    can_manage?: boolean;
    classroom?: ClassroomSummary;
    teacher?: {
        id: number;
        name: string;
    };
    my_record?: AttendanceRecordItem | null;
};

export const ATTENDANCE_STATUS_LABELS: Record<AttendanceStatus, string> = {
    present: 'Hadir',
    excused: 'Izin',
    sick: 'Sakit',
    absent: 'Alpha',
};

export const ATTENDANCE_STATUS_BADGE_CLASSES: Record<AttendanceStatus, string> =
    {
        present:
            'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
        excused: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300',
        sick: 'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300',
        absent: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
    };

export function formatDateTime(value: string | null | undefined): string {
    if (!value) {
        return '-';
    }

    return new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(value));
}

export function formatDateOnly(value: string | null | undefined): string {
    if (!value) {
        return '-';
    }

    return new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
    }).format(new Date(value));
}

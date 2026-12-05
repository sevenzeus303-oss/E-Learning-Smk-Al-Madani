export type AttendanceStatus = 'present' | 'excused' | 'sick' | 'absent';

export type SubmissionType = 'any' | 'file' | 'text' | 'link';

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
    assignments_count?: number;
    quizzes_count?: number;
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

export function formatClassroomScheduleOption(
    classroom: ClassroomSummary,
): string {
    if (!classroom.day_of_week) {
        return formatClassroomOption(classroom);
    }

    const time =
        classroom.start_time && classroom.end_time
            ? ` (${classroom.start_time}-${classroom.end_time})`
            : '';

    return `${formatClassroomOption(classroom)} • ${classroom.day_of_week}${time}`;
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

export type AssignmentSubmissionItem = {
    id: number;
    answer_text?: string | null;
    external_url?: string | null;
    file_name?: string | null;
    file_size?: number | null;
    submitted_at: string;
    is_late: boolean;
    score: number | null;
    feedback?: string | null;
    graded_at: string | null;
};

export type AssignmentItem = {
    id: number;
    classroom_id?: number;
    title: string;
    description?: string;
    attachment_name?: string | null;
    due_at: string | null;
    max_score: number;
    submission_type?: SubmissionType;
    allow_late_submission?: boolean;
    is_published?: boolean;
    is_past_due?: boolean;
    submissions_count?: number;
    classroom?: ClassroomSummary;
    teacher?: {
        id: number;
        name: string;
    };
    my_submission?: AssignmentSubmissionItem | null;
};

export type MaterialItem = {
    id: number;
    classroom_id: number;
    title: string;
    description?: string | null;
    file_name?: string | null;
    link_url?: string | null;
    created_at?: string | null;
    teacher?: {
        id: number;
        name: string;
    };
};

export type QuizQuestionItem = {
    id: number;
    question_text: string;
    option_a: string;
    option_b: string;
    option_c: string;
    option_d: string;
    points: number;
    correct_option?: 'a' | 'b' | 'c' | 'd' | null;
};

export type QuizAttemptItem = {
    id?: number;
    answers?: Record<string, string>;
    score: number;
    max_score: number;
    correct_count?: number;
    total_questions?: number;
    submitted_at?: string;
};

export type QuizItem = {
    id: number;
    classroom_id?: number;
    title: string;
    description?: string | null;
    duration_minutes: number;
    due_at?: string | null;
    is_published?: boolean;
    is_past_due?: boolean;
    questions_count?: number;
    attempts_count?: number;
    classroom?: ClassroomSummary;
    teacher?: {
        id: number;
        name: string;
    };
    questions?: QuizQuestionItem[];
    my_attempt?: QuizAttemptItem | null;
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

export function formatFileSize(bytes: number | null | undefined): string {
    if (!bytes) {
        return '';
    }

    if (bytes < 1024) {
        return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

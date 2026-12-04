import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    ClipboardCheck,
    FileQuestion,
    FileText,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import studentAssignments from '@/routes/student/assignments';
import studentAttendance from '@/routes/student/attendance';
import studentClassrooms from '@/routes/student/classrooms';
import studentQuizzes from '@/routes/student/quizzes';
import {
    ATTENDANCE_STATUS_BADGE_CLASSES,
    ATTENDANCE_STATUS_LABELS,
    formatDateOnly,
    formatDateTime,
} from '@/types/elearning';
import type {
    AssignmentItem,
    AttendanceSessionItem,
    ClassroomSummary,
    QuizItem,
} from '@/types/elearning';

type Props = {
    classroom: ClassroomSummary;
    sessions: AttendanceSessionItem[];
    assignments: AssignmentItem[];
    quizzes: QuizItem[];
};

export default function StudentClassroomShow({
    classroom,
    sessions,
    assignments,
    quizzes,
}: Props) {
    const handleCheckIn = (sessionId: number) => {
        router.post(
            studentAttendance.checkIn.url(sessionId),
            { status: 'present' },
            { preserveScroll: true },
        );
    };

    return (
        <>
            <Head title={`${classroom.name} | Ruang Kelas`} />
            <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
                <div>
                    <Link
                        href={studentClassrooms.index()}
                        className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1e40af] hover:underline"
                    >
                        <ArrowLeft className="size-3.5" />
                        Kembali ke Jadwal Mata Pelajaran
                    </Link>
                    <h1 className="text-xl font-extrabold tracking-tight text-slate-800 sm:text-2xl dark:text-white">
                        {classroom.name}
                    </h1>
                    <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                        Kelas: {classroom.class_code ?? 'XI.TKJ.1'} • Guru:{' '}
                        {classroom.teacher?.name} • Ruang:{' '}
                        {classroom.room ?? 'EL1-P1'}
                    </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Presensi */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <ClipboardCheck className="size-4 text-[#1e40af]" />
                                Presensi Kelas
                            </CardTitle>
                            <CardDescription>
                                Isi absensi saat sesi dibuka oleh guru
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {sessions.length === 0 ? (
                                <p className="text-sm text-muted-foreground">
                                    Belum ada sesi presensi di kelas ini.
                                </p>
                            ) : (
                                <div className="space-y-3">
                                    {sessions.map((session) => (
                                        <div
                                            key={session.id}
                                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 text-xs"
                                        >
                                            <div>
                                                <div className="font-semibold">
                                                    {session.title}
                                                </div>
                                                <div className="text-[11px] text-muted-foreground">
                                                    {formatDateOnly(
                                                        session.session_date,
                                                    )}
                                                </div>
                                            </div>
                                            {session.my_record ? (
                                                <span
                                                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${ATTENDANCE_STATUS_BADGE_CLASSES[session.my_record.status]}`}
                                                >
                                                    {
                                                        ATTENDANCE_STATUS_LABELS[
                                                            session.my_record
                                                                .status
                                                        ]
                                                    }
                                                </span>
                                            ) : session.is_currently_open ? (
                                                <Button
                                                    size="sm"
                                                    className="bg-[#168a53] text-white hover:bg-[#137546]"
                                                    onClick={() =>
                                                        handleCheckIn(
                                                            session.id,
                                                        )
                                                    }
                                                >
                                                    Absen Hadir
                                                </Button>
                                            ) : (
                                                <Badge variant="secondary">
                                                    Ditutup
                                                </Badge>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Tugas */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <FileText className="size-4 text-amber-600" />
                                Tugas Kelas
                            </CardTitle>
                            <CardDescription>
                                Buka tugas untuk membaca instruksi & kirim
                                jawaban
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {assignments.length === 0 ? (
                                <p className="text-sm text-muted-foreground">
                                    Belum ada tugas di kelas ini.
                                </p>
                            ) : (
                                <div className="space-y-3">
                                    {assignments.map((assignment) => (
                                        <Link
                                            key={assignment.id}
                                            href={studentAssignments.show(
                                                assignment.id,
                                            )}
                                            className="flex items-center justify-between rounded-xl border p-3 text-xs transition hover:bg-accent/50"
                                        >
                                            <div>
                                                <div className="font-semibold">
                                                    {assignment.title}
                                                </div>
                                                <div className="text-[11px] text-muted-foreground">
                                                    Tenggat:{' '}
                                                    {formatDateTime(
                                                        assignment.due_at,
                                                    )}
                                                </div>
                                            </div>
                                            {assignment.my_submission ? (
                                                assignment.my_submission
                                                    .score !== null ? (
                                                    <Badge>
                                                        Nilai:{' '}
                                                        {
                                                            assignment
                                                                .my_submission
                                                                .score
                                                        }
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="secondary">
                                                        Dikumpulkan
                                                    </Badge>
                                                )
                                            ) : (
                                                <Badge variant="outline">
                                                    Kerjakan
                                                </Badge>
                                            )}
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Kuis */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <FileQuestion className="size-4 text-emerald-600" />
                                Kuis Kelas
                            </CardTitle>
                            <CardDescription>
                                Evaluasi kuis pilihan ganda pada kelas ini
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {quizzes.length === 0 ? (
                                <p className="text-sm text-muted-foreground">
                                    Belum ada kuis di kelas ini.
                                </p>
                            ) : (
                                <div className="space-y-3">
                                    {quizzes.map((quiz) => (
                                        <Link
                                            key={quiz.id}
                                            href={studentQuizzes.show(quiz.id)}
                                            className="flex items-center justify-between rounded-xl border p-3 text-xs transition hover:bg-accent/50"
                                        >
                                            <div>
                                                <div className="font-semibold">
                                                    {quiz.title}
                                                </div>
                                                <div className="text-[11px] text-muted-foreground">
                                                    {quiz.questions_count ?? 0}{' '}
                                                    Soal •{' '}
                                                    {quiz.duration_minutes}{' '}
                                                    Menit
                                                </div>
                                            </div>
                                            {quiz.my_attempt ? (
                                                <Badge className="bg-emerald-600 text-white">
                                                    Nilai:{' '}
                                                    {quiz.my_attempt.score}
                                                </Badge>
                                            ) : (
                                                <Badge variant="outline">
                                                    Mulai
                                                </Badge>
                                            )}
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, ClipboardCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import studentAttendance from '@/routes/student/attendance';
import studentClassrooms from '@/routes/student/classrooms';
import {
    ATTENDANCE_STATUS_BADGE_CLASSES,
    ATTENDANCE_STATUS_LABELS,
    formatDateOnly,
} from '@/types/elearning';
import type {
    AttendanceSessionItem,
    ClassroomSummary,
} from '@/types/elearning';

type Props = {
    classroom: ClassroomSummary;
    sessions: AttendanceSessionItem[];
};

export default function StudentClassroomShow({ classroom, sessions }: Props) {
    const handleCheckIn = (sessionId: number) => {
        router.post(
            studentAttendance.checkIn.url(sessionId),
            { status: 'present' },
            { preserveScroll: true },
        );
    };

    return (
        <>
            <Head title={`${classroom.name} | Presensi Kelas`} />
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

                <Card className="max-w-3xl">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <ClipboardCheck className="size-4 text-[#1e40af]" />
                            Presensi Kelas
                        </CardTitle>
                        <CardDescription>
                            Isi absensi saat sesi dibuka oleh guru.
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
                                                        session.my_record.status
                                                    ]
                                                }
                                            </span>
                                        ) : session.is_currently_open ? (
                                            <Button
                                                size="sm"
                                                className="bg-[#168a53] text-white hover:bg-[#137546]"
                                                onClick={() =>
                                                    handleCheckIn(session.id)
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
            </div>
        </>
    );
}

import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, ClipboardCheck, Users } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import teacherAttendance from '@/routes/teacher/attendance';
import teacherClassrooms from '@/routes/teacher/classrooms';
import { formatDateOnly } from '@/types/elearning';
import type {
    AttendanceSessionItem,
    ClassroomSummary,
    StudentSummary,
} from '@/types/elearning';

type ClassroomDetail = ClassroomSummary & {
    students: StudentSummary[];
    attendance_sessions: AttendanceSessionItem[];
};

type Props = {
    classroom: ClassroomDetail;
    canManageAttendance: boolean;
};

export default function TeacherClassroomShow({
    classroom,
    canManageAttendance,
}: Props) {
    const [sessionOpen, setSessionOpen] = useState(false);

    const today = new Date().toISOString().slice(0, 10);

    const { data, setData, post, processing, errors, reset } = useForm({
        class_code: classroom.class_code ?? '',
        title: '',
        session_date: today,
        is_open: true,
        notes: '',
    });

    const handleCreateSession = (e: React.FormEvent) => {
        e.preventDefault();
        post(teacherAttendance.store.url(), {
            onSuccess: () => {
                reset('title', 'notes');
                setSessionOpen(false);
            },
        });
    };

    const scheduleSlots =
        classroom.schedule_slots && classroom.schedule_slots.length > 0
            ? classroom.schedule_slots
            : classroom.day_of_week
              ? [
                    {
                        day_of_week: classroom.day_of_week,
                        start_time: classroom.start_time ?? '08:00',
                        end_time: classroom.end_time ?? '10:30',
                    },
                ]
              : [];
    const scheduleText = scheduleSlots
        .map(
            (slot) => `${slot.day_of_week} ${slot.start_time}-${slot.end_time}`,
        )
        .join(' • ');

    return (
        <>
            <Head title={`${classroom.name} | Detail Kelas Guru`} />
            <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <Link
                            href={teacherClassrooms.index()}
                            className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1e40af] hover:underline"
                        >
                            <ArrowLeft className="size-3.5" />
                            Kembali ke Jadwal Mata Pelajaran
                        </Link>
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-xl font-extrabold tracking-tight text-slate-800 sm:text-2xl dark:text-white">
                                {classroom.name}
                            </h1>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                            Kelas: {classroom.class_code ?? 'XI.TKJ.1'} •{' '}
                            {scheduleText || 'Belum ada jadwal'} • Ruang:{' '}
                            {classroom.room ??
                                `R. ${classroom.class_code ?? '-'}`}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {canManageAttendance && (
                            <Dialog
                                open={sessionOpen}
                                onOpenChange={setSessionOpen}
                            >
                                <DialogTrigger asChild>
                                    <Button variant="outline" size="sm">
                                        <ClipboardCheck className="mr-1.5 size-4" />
                                        Buka Sesi Absensi
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <form onSubmit={handleCreateSession}>
                                        <DialogHeader>
                                            <DialogTitle>
                                                Buat Sesi Absensi
                                            </DialogTitle>
                                            <DialogDescription>
                                                Absensi harian untuk kelas{' '}
                                                {classroom.class_code ??
                                                    classroom.name}
                                                . Satu kelas cukup diabsen
                                                sekali per hari.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <InputError
                                            message={errors.class_code}
                                            className="mb-2"
                                        />
                                        <div className="grid gap-4 py-4">
                                            <div className="grid gap-2">
                                                <Label htmlFor="title">
                                                    Judul Pertemuan
                                                </Label>
                                                <Input
                                                    id="title"
                                                    required
                                                    value={data.title}
                                                    onChange={(e) =>
                                                        setData(
                                                            'title',
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="Contoh: Pertemuan 3 - Materi & Praktik"
                                                />
                                                <InputError
                                                    message={errors.title}
                                                />
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="session_date">
                                                    Tanggal
                                                </Label>
                                                <Input
                                                    id="session_date"
                                                    type="date"
                                                    required
                                                    value={data.session_date}
                                                    onChange={(e) =>
                                                        setData(
                                                            'session_date',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                                <InputError
                                                    message={
                                                        errors.session_date
                                                    }
                                                />
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="notes">
                                                    Catatan (Opsional)
                                                </Label>
                                                <Input
                                                    id="notes"
                                                    value={data.notes}
                                                    onChange={(e) =>
                                                        setData(
                                                            'notes',
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="Instruksi singkat untuk siswa"
                                                />
                                            </div>
                                        </div>
                                        <DialogFooter>
                                            <Button
                                                type="submit"
                                                disabled={processing}
                                            >
                                                {processing && <Spinner />}
                                                Buat & Buka Sesi
                                            </Button>
                                        </DialogFooter>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        )}
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    {canManageAttendance && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <ClipboardCheck className="size-4 text-[#1e40af]" />
                                    Sesi Absensi (
                                    {classroom.attendance_sessions.length})
                                </CardTitle>
                                <CardDescription>
                                    Klik sesi untuk mengisi atau cek kehadiran
                                    siswa
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {classroom.attendance_sessions.length === 0 ? (
                                    <p className="text-sm text-muted-foreground">
                                        Belum ada sesi absensi.
                                    </p>
                                ) : (
                                    <div className="space-y-2.5">
                                        {classroom.attendance_sessions.map(
                                            (session) => (
                                                <Link
                                                    key={session.id}
                                                    href={teacherAttendance.show(
                                                        session.id,
                                                    )}
                                                    className="flex items-center justify-between rounded-xl border p-3 text-xs transition hover:bg-accent/50"
                                                >
                                                    <div>
                                                        <div className="font-semibold">
                                                            {session.title}
                                                        </div>
                                                        <div className="text-[11px] text-muted-foreground">
                                                            {formatDateOnly(
                                                                session.session_date,
                                                            )}{' '}
                                                            •{' '}
                                                            {session.records_count ??
                                                                0}{' '}
                                                            tercatat
                                                        </div>
                                                    </div>
                                                    <Badge
                                                        variant={
                                                            session.is_open
                                                                ? 'default'
                                                                : 'secondary'
                                                        }
                                                    >
                                                        {session.is_open
                                                            ? 'Dibuka'
                                                            : 'Ditutup'}
                                                    </Badge>
                                                </Link>
                                            ),
                                        )}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    )}

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <Users className="size-4 text-slate-600" />
                                Daftar Siswa ({classroom.students.length})
                            </CardTitle>
                            <CardDescription>
                                Siswa yang terdaftar di kelas ini.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {classroom.students.length === 0 ? (
                                <p className="text-sm text-muted-foreground">
                                    Belum ada siswa yang bergabung.
                                </p>
                            ) : (
                                <ul className="divide-y text-xs">
                                    {classroom.students.map((student) => (
                                        <li key={student.id} className="py-2">
                                            <div className="font-semibold">
                                                {student.name}
                                            </div>
                                            <div className="text-muted-foreground">
                                                {student.identity_number
                                                    ? `NIS: ${student.identity_number} • `
                                                    : ''}
                                                {student.email}
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

import { Head, Link, useForm } from '@inertiajs/react';
import {
    BookOpen,
    Building2,
    Calendar,
    CalendarDays,
    Check,
    CheckCircle2,
    Clock,
    Copy,
    FileQuestion,
    FileText,
    GraduationCap,
    Hash,
    KeyRound,
    LogIn,
    Monitor,
    Plus,
    Users,
    Zap,
} from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import teacherAssignments from '@/routes/teacher/assignments';
import teacherAttendance from '@/routes/teacher/attendance';
import teacherClassrooms from '@/routes/teacher/classrooms';
import teacherQuizzes from '@/routes/teacher/quizzes';
import type { ClassroomSummary } from '@/types/elearning';

type Props = {
    classrooms: ClassroomSummary[];
    todayDay: string;
};

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export default function TeacherClassroomsIndex({
    classrooms,
    todayDay,
}: Props) {
    const [open, setOpen] = useState(false);
    const [copiedId, setCopiedId] = useState<number | null>(null);

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        subject: '',
        class_code: 'XI.TKJ.1',
        course_code: '101',
        credits: 3,
        room: 'EL1-P1',
        day_of_week: todayDay === 'Minggu' ? 'Senin' : todayDay,
        start_time: '08:00',
        end_time: '10:30',
        description: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(teacherClassrooms.store.url(), {
            onSuccess: () => {
                reset('name', 'subject', 'description');
                setOpen(false);
            },
        });
    };

    const copyCode = (id: number, code?: string) => {
        if (!code) {
            return;
        }
        void navigator.clipboard.writeText(code);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 1500);
    };

    const todayDateLabel = new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(new Date());

    const todayClassrooms = classrooms.filter(
        (c) => (c.day_of_week ?? '').toLowerCase() === todayDay.toLowerCase(),
    );
    const otherClassrooms = classrooms.filter(
        (c) => (c.day_of_week ?? '').toLowerCase() !== todayDay.toLowerCase(),
    );

    return (
        <>
            <Head title="Jadwal Mata Pelajaran Guru | E-Learning SMK Al-Madani" />

            <div className="flex flex-1 flex-col gap-7 p-4 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <CalendarDays className="size-6 text-emerald-600" />
                            <h1 className="text-xl font-extrabold tracking-tight text-slate-800 sm:text-2xl dark:text-white">
                                Jadwal Mata Pelajaran Guru
                            </h1>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                            Kelola jadwal kelas, buka presensi siswa, buat form
                            tugas, dan susun kuis mata pelajaran.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 shadow-2xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                            <Clock className="size-3.5 text-emerald-600" />
                            {todayDateLabel}
                        </span>

                        <Dialog open={open} onOpenChange={setOpen}>
                            <DialogTrigger asChild>
                                <Button
                                    size="sm"
                                    className="bg-[#1e40af] text-white hover:bg-[#1e3a8a]"
                                >
                                    <Plus className="mr-1.5 size-4" />
                                    Buat Jadwal Kelas
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-lg">
                                <form onSubmit={handleSubmit}>
                                    <DialogHeader>
                                        <DialogTitle>
                                            Buat Jadwal Kelas Baru
                                        </DialogTitle>
                                        <DialogDescription>
                                            Kode unik gabung kelas dibuat
                                            otomatis untuk dibagikan kepada
                                            siswa.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <div className="grid gap-3.5 py-4">
                                        <div className="grid gap-1.5">
                                            <Label htmlFor="name">
                                                Nama Mata Pelajaran
                                            </Label>
                                            <Input
                                                id="name"
                                                required
                                                value={data.name}
                                                onChange={(e) =>
                                                    setData(
                                                        'name',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Contoh: PEMROGRAMAN WEB"
                                            />
                                            <InputError message={errors.name} />
                                        </div>

                                        <div className="grid grid-cols-3 gap-3">
                                            <div className="grid gap-1.5">
                                                <Label htmlFor="class_code">
                                                    Kelas
                                                </Label>
                                                <Input
                                                    id="class_code"
                                                    value={data.class_code}
                                                    onChange={(e) =>
                                                        setData(
                                                            'class_code',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="grid gap-1.5">
                                                <Label htmlFor="course_code">
                                                    Kode Mapel
                                                </Label>
                                                <Input
                                                    id="course_code"
                                                    value={data.course_code}
                                                    onChange={(e) =>
                                                        setData(
                                                            'course_code',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="grid gap-1.5">
                                                <Label htmlFor="credits">
                                                    Jam (JP)
                                                </Label>
                                                <Input
                                                    id="credits"
                                                    type="number"
                                                    min={1}
                                                    max={12}
                                                    value={data.credits}
                                                    onChange={(e) =>
                                                        setData(
                                                            'credits',
                                                            Number(
                                                                e.target.value,
                                                            ),
                                                        )
                                                    }
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-3 gap-3">
                                            <div className="grid gap-1.5">
                                                <Label>Hari</Label>
                                                <Select
                                                    value={data.day_of_week}
                                                    onValueChange={(v) =>
                                                        setData(
                                                            'day_of_week',
                                                            v,
                                                        )
                                                    }
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {DAYS.map((d) => (
                                                            <SelectItem
                                                                key={d}
                                                                value={d}
                                                            >
                                                                {d}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div className="grid gap-1.5">
                                                <Label htmlFor="start_time">
                                                    Jam Mulai
                                                </Label>
                                                <Input
                                                    id="start_time"
                                                    type="time"
                                                    value={data.start_time}
                                                    onChange={(e) =>
                                                        setData(
                                                            'start_time',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="grid gap-1.5">
                                                <Label htmlFor="end_time">
                                                    Jam Selesai
                                                </Label>
                                                <Input
                                                    id="end_time"
                                                    type="time"
                                                    value={data.end_time}
                                                    onChange={(e) =>
                                                        setData(
                                                            'end_time',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="grid gap-1.5">
                                                <Label htmlFor="room">
                                                    Ruang
                                                </Label>
                                                <Input
                                                    id="room"
                                                    value={data.room}
                                                    onChange={(e) =>
                                                        setData(
                                                            'room',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="grid gap-1.5">
                                                <Label htmlFor="subject">
                                                    Kelompok Mapel
                                                </Label>
                                                <Input
                                                    id="subject"
                                                    value={data.subject}
                                                    onChange={(e) =>
                                                        setData(
                                                            'subject',
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="Produktif / Umum"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <DialogFooter>
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                        >
                                            {processing && <Spinner />}
                                            Simpan Jadwal Kelas
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>

                {/* Section 1: Jadwal Hari Ini */}
                <section className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Zap className="size-4 text-emerald-600" />
                            <h2 className="text-base font-bold text-slate-800 dark:text-white">
                                Jadwal Mata Pelajaran Hari Ini ({todayDay})
                            </h2>
                        </div>
                        <span className="rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white">
                            {todayClassrooms.length} Mata Pelajaran
                        </span>
                    </div>

                    {todayClassrooms.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
                            Tidak ada jadwal mengajar pada hari {todayDay}.
                        </div>
                    ) : (
                        <div className="grid gap-6 lg:grid-cols-2">
                            {todayClassrooms.map((classroom) => (
                                <TeacherScheduleCard
                                    key={classroom.id}
                                    classroom={classroom}
                                    isToday
                                    copiedId={copiedId}
                                    onCopy={copyCode}
                                />
                            ))}
                        </div>
                    )}
                </section>

                {/* Section 2: Jadwal Hari Lainnya */}
                <section className="space-y-4 border-t border-slate-200 pt-6 dark:border-slate-800">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center gap-2">
                                <Calendar className="size-4 text-rose-600" />
                                <h2 className="text-base font-bold text-rose-800 dark:text-rose-300">
                                    Jadwal Mata Pelajaran Hari Lainnya
                                </h2>
                            </div>
                            <p className="text-xs text-slate-400">
                                Daftar kelas ajar rutin mingguan selain hari
                                ini.
                            </p>
                        </div>
                        <span className="rounded-full bg-rose-600 px-3 py-1 text-[11px] font-bold text-white">
                            {otherClassrooms.length} Mata Pelajaran
                        </span>
                    </div>

                    {otherClassrooms.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
                            Belum ada kelas di hari lainnya.
                        </div>
                    ) : (
                        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                            {otherClassrooms.map((classroom) => (
                                <TeacherScheduleCard
                                    key={classroom.id}
                                    classroom={classroom}
                                    isToday={false}
                                    copiedId={copiedId}
                                    onCopy={copyCode}
                                />
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}

function TeacherScheduleCard({
    classroom,
    isToday,
    copiedId,
    onCopy,
}: {
    classroom: ClassroomSummary;
    isToday: boolean;
    copiedId: number | null;
    onCopy: (id: number, code?: string) => void;
}) {
    const timeRange = `${classroom.start_time ?? '08:00'}-${classroom.end_time ?? '10:30'}`;

    return (
        <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div
                className={`p-5 text-white ${
                    isToday
                        ? 'bg-gradient-to-r from-[#6d28d9] to-[#7c3aed]'
                        : 'bg-gradient-to-r from-[#1e3a8a] to-[#2563eb]'
                }`}
            >
                <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase">
                        {isToday ? 'Kelas Aktif' : 'Kelas Teori'}
                    </span>
                    {isToday ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                            <CheckCircle2 className="size-3" />
                            Hari Ini
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#1e40af]">
                            <Calendar className="size-3" />
                            {classroom.day_of_week ?? 'Terjadwal'}
                        </span>
                    )}
                </div>

                <h3 className="mt-3 text-base font-extrabold tracking-tight uppercase sm:text-lg">
                    {classroom.name}
                </h3>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-white/90">
                    <GraduationCap className="size-3.5" />
                    <span>Kelas: {classroom.class_code ?? 'XI.TKJ.1'}</span>
                </div>
            </div>

            <div className="divide-y divide-slate-100 px-5 py-2 text-xs dark:divide-slate-800">
                <div className="flex items-center justify-between py-2.5">
                    <span className="flex items-center gap-2 text-slate-500">
                        <Clock className="size-3.5 text-slate-400" />
                        {isToday ? 'Waktu:' : 'Hari & Jam:'}
                    </span>
                    <span className="font-bold text-emerald-600">
                        {isToday
                            ? timeRange
                            : `${classroom.day_of_week ?? '-'}, ${timeRange}`}
                    </span>
                </div>

                <div className="flex items-center justify-between py-2.5">
                    <span className="flex items-center gap-2 text-slate-500">
                        <Users className="size-3.5 text-slate-400" />
                        Siswa Terdaftar:
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                        {classroom.students_count ?? 0} Siswa
                    </span>
                </div>

                <div className="flex items-center justify-between py-2.5">
                    <span className="flex items-center gap-2 text-slate-500">
                        <Hash className="size-3.5 text-slate-400" />
                        Kode Mapel:
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                        {classroom.course_code ?? classroom.id}
                    </span>
                </div>

                <div className="flex items-center justify-between py-2.5">
                    <span className="flex items-center gap-2 text-slate-500">
                        <BookOpen className="size-3.5 text-slate-400" />
                        Jam Pelajaran:
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                        {classroom.credits ?? 3} JP
                    </span>
                </div>

                <div className="flex items-center justify-between py-2.5">
                    <span className="flex items-center gap-2 text-slate-500">
                        <Monitor className="size-3.5 text-slate-400" />
                        Ruang:
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                        {classroom.room ?? 'EL1-P1'}
                    </span>
                </div>

                <div className="flex items-center justify-between py-2.5">
                    <span className="flex items-center gap-2 text-slate-500">
                        <Building2 className="size-3.5 text-slate-400" />
                        Sekolah:
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                        SMK Al-Madani
                    </span>
                </div>

                <div className="flex items-center justify-between py-2.5">
                    <span className="flex items-center gap-2 text-slate-500">
                        <KeyRound className="size-3.5 text-slate-400" />
                        Kd Gabung:
                    </span>
                    <button
                        type="button"
                        onClick={() => onCopy(classroom.id, classroom.code)}
                        className="inline-flex items-center gap-1.5 font-mono font-bold text-[#1e40af] hover:underline dark:text-blue-400"
                    >
                        <span>{classroom.code}</span>
                        {copiedId === classroom.id ? (
                            <Check className="size-3.5 text-emerald-600" />
                        ) : (
                            <Copy className="size-3.5" />
                        )}
                    </button>
                </div>
            </div>

            <div className="mt-auto space-y-2.5 px-5 pt-2 pb-5">
                <Link
                    href={teacherClassrooms.show(classroom.id)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#168a53] py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#137546]"
                >
                    <LogIn className="size-4" />
                    Masuk Kelas & Kelola Absen
                </Link>

                <div className="grid grid-cols-3 gap-2">
                    <Link
                        href={teacherAttendance.index()}
                        className="flex items-center justify-center gap-1 rounded-lg border border-blue-200 py-1.5 text-[11px] font-semibold text-blue-700 transition hover:bg-blue-50 dark:border-blue-900 dark:text-blue-300 dark:hover:bg-blue-950/50"
                    >
                        <Clock className="size-3.5" />
                        Presensi
                    </Link>
                    <Link
                        href={teacherQuizzes.create.url({
                            query: { classroom_id: classroom.id },
                        })}
                        className="flex items-center justify-center gap-1 rounded-lg border border-emerald-200 py-1.5 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-50 dark:border-emerald-900 dark:text-emerald-300 dark:hover:bg-emerald-950/50"
                    >
                        <FileQuestion className="size-3.5" />
                        Buat Kuis
                    </Link>
                    <Link
                        href={teacherAssignments.create.url({
                            query: { classroom_id: classroom.id },
                        })}
                        className="flex items-center justify-center gap-1 rounded-lg border border-amber-300 py-1.5 text-[11px] font-semibold text-amber-700 transition hover:bg-amber-50 dark:border-amber-900 dark:text-amber-300 dark:hover:bg-amber-950/50"
                    >
                        <FileText className="size-3.5" />
                        Buat Tugas
                    </Link>
                </div>
            </div>
        </div>
    );
}

import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    BookOpen,
    Building2,
    Calendar,
    CalendarDays,
    CheckCircle2,
    ClipboardCheck,
    Clock,
    FileQuestion,
    FileText,
    GraduationCap,
    Hash,
    LogIn,
    Monitor,
    Plus,
    Pencil,
    Trash2,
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
import teacherMaterials from '@/routes/teacher/materials';
import teacherQuizzes from '@/routes/teacher/quizzes';
import type { ClassroomSummary } from '@/types/elearning';

type Props = {
    classrooms: ClassroomSummary[];
    todayDay: string;
    canManageAllClasses: boolean;
    isScheduleManager: boolean;
    selectedTeacherId: number | null;
    teachers: { id: number; name: string }[];
    classGroups: { class_code: string; students_count: number }[];
};

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export default function TeacherClassroomsIndex({
    classrooms,
    todayDay,
    canManageAllClasses,
    isScheduleManager,
    selectedTeacherId,
    teachers,
    classGroups,
}: Props) {
    const [open, setOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [selectedClassCode, setSelectedClassCode] = useState('all');

    const defaultTeacherId = selectedTeacherId
        ? String(selectedTeacherId)
        : teachers[0]
          ? String(teachers[0].id)
          : '';

    const selectedTeacher = teachers.find(
        (teacher) => teacher.id === selectedTeacherId,
    );

    const { data, setData, post, patch, processing, errors, reset } = useForm({
        teacher_id: defaultTeacherId,
        name: '',
        subject: '',
        class_code: '10-RPL',
        course_code: '101',
        credits: 3,
        room: 'EL1-P1',
        day_of_week: todayDay === 'Minggu' ? 'Senin' : todayDay,
        start_time: '08:00',
        end_time: '10:30',
        schedule_slots: isScheduleManager
            ? [
                  {
                      day_of_week: todayDay === 'Minggu' ? 'Senin' : todayDay,
                      start_time: '08:00',
                      end_time: '10:30',
                  },
              ]
            : [],
        description: '',
    });

    const updateScheduleSlot = (
        index: number,
        key: 'day_of_week' | 'start_time' | 'end_time',
        value: string,
    ) => {
        setData(
            'schedule_slots',
            data.schedule_slots.map((slot, slotIndex) =>
                slotIndex === index ? { ...slot, [key]: value } : slot,
            ),
        );
    };

    const addScheduleSlot = () => {
        setData('schedule_slots', [
            ...data.schedule_slots,
            { day_of_week: 'Senin', start_time: '08:00', end_time: '10:30' },
        ]);
    };

    const removeScheduleSlot = (index: number) => {
        setData(
            'schedule_slots',
            data.schedule_slots.filter((_, slotIndex) => slotIndex !== index),
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const options = {
            onSuccess: () => {
                setEditingId(null);
                reset('name', 'subject', 'description');
                setOpen(false);
            },
        };

        if (editingId !== null) {
            patch(teacherClassrooms.update.url(editingId), options);

            return;
        }

        post(teacherClassrooms.store.url(), options);
    };

    const openEdit = (classroom: ClassroomSummary) => {
        const slots =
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
                  : [
                        {
                            day_of_week: 'Senin',
                            start_time: '08:00',
                            end_time: '10:30',
                        },
                    ];

        setData({
            teacher_id: String(
                classroom.teacher_id ??
                    classroom.teacher?.id ??
                    teachers[0]?.id ??
                    '',
            ),
            name: classroom.name,
            subject: classroom.subject ?? '',
            class_code: classroom.class_code ?? '',
            course_code: classroom.course_code ?? '',
            credits: classroom.credits ?? 3,
            room: classroom.room ?? '',
            day_of_week: slots[0].day_of_week,
            start_time: slots[0].start_time,
            end_time: slots[0].end_time,
            schedule_slots: slots,
            description: classroom.description ?? '',
        });
        setEditingId(classroom.id);
        setOpen(true);
    };

    const resetCreateForm = () => {
        const day = todayDay === 'Minggu' ? 'Senin' : todayDay;

        setData({
            teacher_id: defaultTeacherId,
            name: '',
            subject: '',
            class_code:
                selectedClassCode !== 'all' ? selectedClassCode : '10-RPL',
            course_code: '101',
            credits: 3,
            room: 'EL1-P1',
            day_of_week: day,
            start_time: '08:00',
            end_time: '10:30',
            schedule_slots: isScheduleManager
                ? [
                      {
                          day_of_week: day,
                          start_time: '08:00',
                          end_time: '10:30',
                      },
                  ]
                : [],
            description: '',
        });
    };

    const handleDelete = (classroom: ClassroomSummary) => {
        if (
            !window.confirm(
                `Hapus jadwal ${classroom.name} untuk kelas ${classroom.class_code ?? '-'}?`,
            )
        ) {
            return;
        }

        router.delete(teacherClassrooms.destroy.url(classroom.id), {
            preserveScroll: true,
        });
    };

    const handleDeleteAll = () => {
        const scope = [
            selectedTeacher ? `guru ${selectedTeacher.name}` : null,
            selectedClassCode === 'all'
                ? 'SEMUA kelas'
                : `kelas ${selectedClassCode}`,
        ]
            .filter(Boolean)
            .join(' ');

        const confirmed = window.confirm(
            `Hapus SEMUA jadwal mapel untuk ${scope}? Tindakan ini tidak dapat dibatalkan.`,
        );

        if (!confirmed) {
            return;
        }

        router.delete(
            teacherClassrooms.destroyAll.url({
                query: {
                    ...(selectedClassCode !== 'all'
                        ? { class_code: selectedClassCode }
                        : {}),
                    ...(selectedTeacherId
                        ? { teacher_id: selectedTeacherId }
                        : {}),
                },
            }),
            { preserveScroll: true },
        );
    };

    const todayDateLabel = new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(new Date());

    const slotsFor = (classroom: ClassroomSummary) =>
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

    const todaySlotsFor = (classroom: ClassroomSummary) =>
        slotsFor(classroom).filter(
            (slot) => slot.day_of_week.toLowerCase() === todayDay.toLowerCase(),
        );

    const todayClassrooms = classrooms.filter(
        (classroom) => todaySlotsFor(classroom).length > 0,
    );
    const otherClassrooms = classrooms.filter(
        (classroom) => todaySlotsFor(classroom).length === 0,
    );

    // Combine duplicate cards that belong to the same subject and class on
    // the same day, so a subject split by a break becomes one card.
    const groupedTodayClassrooms = (() => {
        const groups = new Map<string, ClassroomSummary[]>();

        for (const classroom of todayClassrooms) {
            const key = [
                classroom.class_code ?? '',
                classroom.name,
                classroom.course_code ?? '',
            ].join('|');

            groups.set(key, [...(groups.get(key) ?? []), classroom]);
        }

        return [...groups.values()]
            .map((members) => {
                const ordered = [...members].sort((a, b) =>
                    (todaySlotsFor(a)[0]?.start_time ?? '').localeCompare(
                        todaySlotsFor(b)[0]?.start_time ?? '',
                    ),
                );
                const slots = ordered
                    .flatMap((classroom) => todaySlotsFor(classroom))
                    .sort((a, b) => a.start_time.localeCompare(b.start_time));

                return {
                    ...ordered[0],
                    schedule_slots: slots,
                    credits: members.reduce(
                        (total, classroom) => total + (classroom.credits ?? 0),
                        0,
                    ),
                };
            })
            .sort((a, b) =>
                (a.schedule_slots?.[0]?.start_time ?? '').localeCompare(
                    b.schedule_slots?.[0]?.start_time ?? '',
                ),
            );
    })();
    const selectedClassrooms =
        selectedClassCode === 'all'
            ? classrooms
            : classrooms.filter(
                  (c) => (c.class_code ?? '') === selectedClassCode,
              );
    const classCount = (classCode: string) =>
        classrooms.filter((c) => (c.class_code ?? '') === classCode).length;

    return (
        <>
            <Head title="Jadwal Mata Pelajaran Guru | E-Learning SMK Al-Madani" />

            <div className="flex flex-1 flex-col gap-7 p-4 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <CalendarDays className="size-6 text-emerald-600" />
                            <h1 className="text-xl font-extrabold tracking-tight text-slate-800 sm:text-2xl dark:text-white">
                                {isScheduleManager
                                    ? selectedTeacher
                                        ? `Jadwal Mengajar: ${selectedTeacher.name}`
                                        : 'Kelola Jadwal Mata Pelajaran'
                                    : canManageAllClasses
                                      ? 'Koordinator Absensi'
                                      : 'Jadwal Mata Pelajaran Guru'}
                            </h1>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                            {isScheduleManager
                                ? selectedTeacher
                                    ? 'Atur mata pelajaran, kelas, dan jam mengajar guru ini. Perubahan langsung tersimpan ke jadwal.'
                                    : 'Buat dan atur jadwal mata pelajaran untuk seluruh kelas serta tentukan guru pengampunya.'
                                : canManageAllClasses
                                  ? 'Akun ini tidak memiliki jadwal mengajar. Kelola absensi dan rekap seluruh kelas dari halaman Absensi Siswa.'
                                  : 'Kelola jadwal kelas, bagikan materi, buka presensi siswa, buat form tugas, dan susun kuis mata pelajaran.'}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 shadow-2xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                            <Clock className="size-3.5 text-emerald-600" />
                            {todayDateLabel}
                        </span>

                        {isScheduleManager && selectedTeacherId && (
                            <Button asChild size="sm" variant="outline">
                                <Link href={teacherClassrooms.index()}>
                                    Tampilkan Semua Jadwal
                                </Link>
                            </Button>
                        )}

                        {canManageAllClasses && (
                            <Button
                                asChild
                                size="sm"
                                className="bg-[#168a53] text-white hover:bg-[#137546]"
                            >
                                <Link href={teacherAttendance.index()}>
                                    <ClipboardCheck className="mr-1.5 size-4" />
                                    Absensi Semua Kelas
                                </Link>
                            </Button>
                        )}

                        {isScheduleManager && (
                            <Dialog open={open} onOpenChange={setOpen}>
                                <DialogTrigger asChild>
                                    <Button
                                        size="sm"
                                        className="bg-[#1e40af] text-white hover:bg-[#1e3a8a]"
                                        onClick={() => {
                                            setEditingId(null);
                                            resetCreateForm();
                                        }}
                                    >
                                        <Plus className="mr-1.5 size-4" />
                                        Buat Jadwal Kelas
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="max-h-[90vh] max-w-2xl overflow-hidden">
                                    <form
                                        onSubmit={handleSubmit}
                                        className="flex max-h-[calc(90vh-3rem)] flex-col"
                                    >
                                        <DialogHeader>
                                            <DialogTitle>
                                                {editingId
                                                    ? 'Edit Jadwal Kelas'
                                                    : 'Buat Jadwal Kelas Baru'}
                                            </DialogTitle>
                                            <DialogDescription>
                                                {editingId
                                                    ? 'Perbarui guru pengampu, kelas, atau jam pertemuan jadwal ini.'
                                                    : isScheduleManager
                                                      ? 'Pilih guru pengampu lalu isi detail jadwal. Jadwal akan tampil untuk guru dan siswa terkait.'
                                                      : 'Isi detail jadwal kelas yang akan dibuat. Jadwal akan otomatis tersedia untuk siswa yang terdaftar.'}
                                            </DialogDescription>
                                        </DialogHeader>
                                        <div className="grid min-h-0 flex-1 gap-3.5 overflow-y-auto py-4 pr-1">
                                            {isScheduleManager && (
                                                <div className="grid gap-1.5">
                                                    <Label htmlFor="teacher_id">
                                                        Guru Pengampu
                                                    </Label>
                                                    <Select
                                                        value={data.teacher_id}
                                                        onValueChange={(
                                                            value,
                                                        ) =>
                                                            setData(
                                                                'teacher_id',
                                                                value,
                                                            )
                                                        }
                                                    >
                                                        <SelectTrigger id="teacher_id">
                                                            <SelectValue placeholder="Pilih guru" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {teachers.map(
                                                                (teacher) => (
                                                                    <SelectItem
                                                                        key={
                                                                            teacher.id
                                                                        }
                                                                        value={String(
                                                                            teacher.id,
                                                                        )}
                                                                    >
                                                                        {
                                                                            teacher.name
                                                                        }
                                                                    </SelectItem>
                                                                ),
                                                            )}
                                                        </SelectContent>
                                                    </Select>
                                                    <InputError
                                                        message={
                                                            errors.teacher_id
                                                        }
                                                    />
                                                </div>
                                            )}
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
                                                <InputError
                                                    message={errors.name}
                                                />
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
                                                                    e.target
                                                                        .value,
                                                                ),
                                                            )
                                                        }
                                                    />
                                                </div>
                                            </div>

                                            <p className="text-[11px] text-muted-foreground">
                                                Ruang otomatis mengikuti kelas:{' '}
                                                <strong>
                                                    R. {data.class_code || '-'}
                                                </strong>
                                            </p>

                                            {isScheduleManager ? (
                                                <div className="grid gap-3">
                                                    <div className="flex items-center justify-between gap-3">
                                                        <div>
                                                            <Label>
                                                                Jadwal Pertemuan
                                                            </Label>
                                                            <p className="text-[11px] text-muted-foreground">
                                                                Tambahkan
                                                                beberapa hari
                                                                atau jam dalam
                                                                satu mapel.
                                                            </p>
                                                        </div>
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={
                                                                addScheduleSlot
                                                            }
                                                        >
                                                            <Plus className="mr-1 size-3.5" />
                                                            Tambah Jam
                                                        </Button>
                                                    </div>

                                                    {data.schedule_slots.map(
                                                        (slot, index) => (
                                                            <div
                                                                key={index}
                                                                className="grid grid-cols-[1.2fr_1fr_1fr_auto] items-end gap-2 rounded-xl border p-2.5"
                                                            >
                                                                <div className="grid gap-1">
                                                                    <Label className="text-[11px]">
                                                                        Hari
                                                                    </Label>
                                                                    <Select
                                                                        value={
                                                                            slot.day_of_week
                                                                        }
                                                                        onValueChange={(
                                                                            value,
                                                                        ) =>
                                                                            updateScheduleSlot(
                                                                                index,
                                                                                'day_of_week',
                                                                                value,
                                                                            )
                                                                        }
                                                                    >
                                                                        <SelectTrigger>
                                                                            <SelectValue />
                                                                        </SelectTrigger>
                                                                        <SelectContent>
                                                                            {DAYS.map(
                                                                                (
                                                                                    day,
                                                                                ) => (
                                                                                    <SelectItem
                                                                                        key={
                                                                                            day
                                                                                        }
                                                                                        value={
                                                                                            day
                                                                                        }
                                                                                    >
                                                                                        {
                                                                                            day
                                                                                        }
                                                                                    </SelectItem>
                                                                                ),
                                                                            )}
                                                                        </SelectContent>
                                                                    </Select>
                                                                </div>
                                                                <div className="grid gap-1">
                                                                    <Label className="text-[11px]">
                                                                        Jam
                                                                        Mulai
                                                                    </Label>
                                                                    <Input
                                                                        type="time"
                                                                        value={
                                                                            slot.start_time
                                                                        }
                                                                        onChange={(
                                                                            e,
                                                                        ) =>
                                                                            updateScheduleSlot(
                                                                                index,
                                                                                'start_time',
                                                                                e
                                                                                    .target
                                                                                    .value,
                                                                            )
                                                                        }
                                                                    />
                                                                </div>
                                                                <div className="grid gap-1">
                                                                    <Label className="text-[11px]">
                                                                        Jam
                                                                        Selesai
                                                                    </Label>
                                                                    <Input
                                                                        type="time"
                                                                        value={
                                                                            slot.end_time
                                                                        }
                                                                        onChange={(
                                                                            e,
                                                                        ) =>
                                                                            updateScheduleSlot(
                                                                                index,
                                                                                'end_time',
                                                                                e
                                                                                    .target
                                                                                    .value,
                                                                            )
                                                                        }
                                                                    />
                                                                </div>
                                                                <Button
                                                                    type="button"
                                                                    size="icon"
                                                                    variant="ghost"
                                                                    className="text-rose-600"
                                                                    disabled={
                                                                        data
                                                                            .schedule_slots
                                                                            .length ===
                                                                        1
                                                                    }
                                                                    onClick={() =>
                                                                        removeScheduleSlot(
                                                                            index,
                                                                        )
                                                                    }
                                                                >
                                                                    <Trash2 className="size-4" />
                                                                </Button>
                                                            </div>
                                                        ),
                                                    )}
                                                    <InputError
                                                        message={
                                                            errors.schedule_slots
                                                        }
                                                    />
                                                </div>
                                            ) : (
                                                <div className="grid grid-cols-3 gap-3">
                                                    <div className="grid gap-1.5">
                                                        <Label>Hari</Label>
                                                        <Select
                                                            value={
                                                                data.day_of_week
                                                            }
                                                            onValueChange={(
                                                                v,
                                                            ) =>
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
                                                                {DAYS.map(
                                                                    (d) => (
                                                                        <SelectItem
                                                                            key={
                                                                                d
                                                                            }
                                                                            value={
                                                                                d
                                                                            }
                                                                        >
                                                                            {d}
                                                                        </SelectItem>
                                                                    ),
                                                                )}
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
                                                            value={
                                                                data.start_time
                                                            }
                                                            onChange={(e) =>
                                                                setData(
                                                                    'start_time',
                                                                    e.target
                                                                        .value,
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
                                                            value={
                                                                data.end_time
                                                            }
                                                            onChange={(e) =>
                                                                setData(
                                                                    'end_time',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                        />
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                        <DialogFooter className="shrink-0 border-t pt-3">
                                            <Button
                                                type="submit"
                                                disabled={processing}
                                            >
                                                {processing && <Spinner />}
                                                {editingId
                                                    ? 'Simpan Perubahan'
                                                    : 'Simpan Jadwal Kelas'}
                                            </Button>
                                        </DialogFooter>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        )}
                    </div>
                </div>

                {canManageAllClasses && (
                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 dark:border-emerald-900 dark:bg-emerald-950/40">
                        <div className="flex items-start gap-3">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                                <ClipboardCheck className="size-5" />
                            </span>
                            <div>
                                <div className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                                    Akun Koordinator Absensi
                                </div>
                                <p className="mt-0.5 text-xs text-emerald-800/80 dark:text-emerald-300/80">
                                    Akun ini tidak memiliki jadwal mapel. Anda
                                    dapat mengabsen dan merekap semua kelas 10
                                    sampai 12 dari halaman Absensi Siswa.
                                </p>
                            </div>
                        </div>
                        <Button
                            asChild
                            size="sm"
                            className="bg-[#168a53] text-white hover:bg-[#137546]"
                        >
                            <Link href={teacherAttendance.index()}>
                                Buka Absensi Semua Kelas
                            </Link>
                        </Button>
                    </div>
                )}

                {/* Schedule manager: grouped by class */}
                {isScheduleManager && (
                    <>
                        <section className="space-y-4">
                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setSelectedClassCode('all')}
                                    className={`rounded-full border px-4 py-1.5 text-xs font-bold transition ${
                                        selectedClassCode === 'all'
                                            ? 'border-[#1e40af] bg-[#1e40af] text-white'
                                            : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                                    }`}
                                >
                                    Semua Kelas
                                </button>
                                {classGroups.map((group) => (
                                    <button
                                        key={group.class_code}
                                        type="button"
                                        onClick={() =>
                                            setSelectedClassCode(
                                                group.class_code,
                                            )
                                        }
                                        className={`rounded-full border px-4 py-1.5 text-xs font-bold transition ${
                                            selectedClassCode ===
                                            group.class_code
                                                ? 'border-[#1e40af] bg-[#1e40af] text-white'
                                                : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                                        }`}
                                    >
                                        {group.class_code}
                                        <span
                                            className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] ${
                                                selectedClassCode ===
                                                group.class_code
                                                    ? 'bg-white/20'
                                                    : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                                            }`}
                                        >
                                            {classCount(group.class_code)}
                                        </span>
                                    </button>
                                ))}
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    className="ml-auto border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400"
                                    onClick={handleDeleteAll}
                                >
                                    <Trash2 className="mr-1.5 size-3.5" />
                                    Hapus Semua Mapel
                                </Button>
                            </div>
                        </section>

                        {selectedClassCode === 'all' ? (
                            <div className="space-y-8">
                                {classGroups.map((group) => {
                                    const items = classrooms.filter(
                                        (c) =>
                                            (c.class_code ?? '') ===
                                            group.class_code,
                                    );

                                    return (
                                        <section
                                            key={group.class_code}
                                            className="space-y-4"
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
                                                <h2 className="text-base font-bold text-slate-800 dark:text-white">
                                                    Kelas {group.class_code}
                                                </h2>
                                                <span className="rounded-full bg-blue-600 px-3 py-1 text-[11px] font-bold text-white">
                                                    {items.length} Mata
                                                    Pelajaran
                                                </span>
                                            </div>
                                            {items.length === 0 ? (
                                                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
                                                    Belum ada jadwal untuk kelas
                                                    ini.
                                                </div>
                                            ) : (
                                                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                                                    {items.map((classroom) => (
                                                        <TeacherScheduleCard
                                                            key={classroom.id}
                                                            classroom={
                                                                classroom
                                                            }
                                                            isToday={false}
                                                            isScheduleManager
                                                            onEdit={openEdit}
                                                            onDelete={
                                                                handleDelete
                                                            }
                                                        />
                                                    ))}
                                                </div>
                                            )}
                                        </section>
                                    );
                                })}
                            </div>
                        ) : (
                            <section className="space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
                                    <h2 className="text-base font-bold text-slate-800 dark:text-white">
                                        Kelas {selectedClassCode}
                                    </h2>
                                    <span className="rounded-full bg-blue-600 px-3 py-1 text-[11px] font-bold text-white">
                                        {selectedClassrooms.length} Mata
                                        Pelajaran
                                    </span>
                                </div>
                                {selectedClassrooms.length === 0 ? (
                                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
                                        Belum ada jadwal untuk kelas ini.
                                    </div>
                                ) : (
                                    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                                        {selectedClassrooms.map((classroom) => (
                                            <TeacherScheduleCard
                                                key={classroom.id}
                                                classroom={classroom}
                                                isToday={false}
                                                isScheduleManager
                                                onEdit={openEdit}
                                                onDelete={handleDelete}
                                            />
                                        ))}
                                    </div>
                                )}
                            </section>
                        )}
                    </>
                )}

                {!isScheduleManager && !canManageAllClasses && (
                    <>
                        {/* Section 1: Jadwal Hari Ini */}
                        <section className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Zap className="size-4 text-emerald-600" />
                                    <h2 className="text-base font-bold text-slate-800 dark:text-white">
                                        Jadwal Mata Pelajaran Hari Ini (
                                        {todayDay})
                                    </h2>
                                </div>
                                <span className="rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white">
                                    {groupedTodayClassrooms.length} Mata
                                    Pelajaran
                                </span>
                            </div>

                            {groupedTodayClassrooms.length === 0 ? (
                                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
                                    Tidak ada jadwal mengajar pada hari{' '}
                                    {todayDay}.
                                </div>
                            ) : (
                                <div className="grid gap-6 lg:grid-cols-2">
                                    {groupedTodayClassrooms.map((classroom) => (
                                        <TeacherScheduleCard
                                            key={classroom.id}
                                            classroom={classroom}
                                            isToday
                                            isScheduleManager={
                                                isScheduleManager
                                            }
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
                                        Daftar kelas ajar rutin mingguan selain
                                        hari ini.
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
                                            isScheduleManager={
                                                isScheduleManager
                                            }
                                        />
                                    ))}
                                </div>
                            )}
                        </section>
                    </>
                )}
            </div>
        </>
    );
}

function TeacherScheduleCard({
    classroom,
    isToday,
    isScheduleManager,
    onEdit,
    onDelete,
}: {
    classroom: ClassroomSummary;
    isToday: boolean;
    isScheduleManager: boolean;
    onEdit?: (classroom: ClassroomSummary) => void;
    onDelete?: (classroom: ClassroomSummary) => void;
}) {
    const slots =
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

    const rangesByDay = slots.reduce<Record<string, string[]>>(
        (accumulator, slot) => {
            const range = `${slot.start_time}-${slot.end_time}`;
            accumulator[slot.day_of_week] = [
                ...(accumulator[slot.day_of_week] ?? []),
                range,
            ];

            return accumulator;
        },
        {},
    );

    const uniqueDays = Object.keys(rangesByDay);
    const scheduleText = uniqueDays
        .map((day) => `${day}, ${rangesByDay[day].join(' · ')}`)
        .join(', ');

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
                            {uniqueDays.length > 1
                                ? `${uniqueDays.length} Hari`
                                : (uniqueDays[0] ?? 'Terjadwal')}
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
                {isScheduleManager && classroom.teacher && (
                    <div className="mt-1 flex items-center gap-1.5 text-xs text-white/90">
                        <Users className="size-3.5" />
                        <span>Guru: {classroom.teacher.name}</span>
                    </div>
                )}
            </div>

            <div className="divide-y divide-slate-100 px-5 py-2 text-xs dark:divide-slate-800">
                <div className="flex items-center justify-between py-2.5">
                    <span className="flex items-center gap-2 text-slate-500">
                        <Clock className="size-3.5 text-slate-400" />
                        {isToday ? 'Waktu:' : 'Hari & Jam:'}
                    </span>
                    <span className="text-right font-bold text-emerald-600">
                        {scheduleText || '-'}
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
            </div>

            {!isScheduleManager && (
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
                            href={teacherMaterials.index.url({
                                query: { classroom_id: classroom.id },
                            })}
                            className="flex items-center justify-center gap-1 rounded-lg border border-blue-200 py-1.5 text-[11px] font-semibold text-blue-700 transition hover:bg-blue-50 dark:border-blue-900 dark:text-blue-300 dark:hover:bg-blue-950/50"
                        >
                            <BookOpen className="size-3.5" />
                            Materi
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
            )}

            {isScheduleManager && (onEdit || onDelete) && (
                <div className="mt-auto grid grid-cols-2 gap-2 px-5 pt-2 pb-5">
                    {onEdit && (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onEdit(classroom)}
                        >
                            <Pencil className="mr-1.5 size-3.5" />
                            Edit
                        </Button>
                    )}
                    {onDelete && (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400"
                            onClick={() => onDelete(classroom)}
                        >
                            <Trash2 className="mr-1.5 size-3.5" />
                            Hapus
                        </Button>
                    )}
                </div>
            )}
        </div>
    );
}

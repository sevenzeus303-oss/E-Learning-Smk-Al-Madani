import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    CalendarDays,
    CheckCircle2,
    Clock,
    Pencil,
    Plus,
    ScanBarcode,
    Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import teacherAttendance from '@/routes/teacher/attendance';
import teacherClassrooms from '@/routes/teacher/classrooms';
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

type DailyTeacherEntry = {
    key: string;
    day: string;
    start: string;
    end: string;
    classroom: ClassroomSummary;
};

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

function expandClassroomSlots(
    classroom: ClassroomSummary,
): DailyTeacherEntry[] {
    const rawSlots =
        classroom.schedule_slots && classroom.schedule_slots.length > 0
            ? classroom.schedule_slots
            : classroom.day_of_week
              ? [
                    {
                        day_of_week: classroom.day_of_week,
                        start_time: classroom.start_time ?? '',
                        end_time: classroom.end_time ?? '',
                    },
                ]
              : [];

    return rawSlots
        .filter((slot) => Boolean(slot.day_of_week))
        .map((slot, idx) => ({
            key: `${classroom.id}-${slot.day_of_week}-${slot.start_time}-${idx}`,
            day: slot.day_of_week,
            start: (slot.start_time ?? '').slice(0, 5),
            end: (slot.end_time ?? '').slice(0, 5),
            classroom,
        }));
}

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
        room: 'R. 10-RPL',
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
        const targetClass =
            selectedClassCode !== 'all' ? selectedClassCode : '10-RPL';

        setData({
            teacher_id: defaultTeacherId,
            name: '',
            subject: '',
            class_code: targetClass,
            course_code: '101',
            credits: 3,
            room: `R. ${targetClass}`,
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

        if (
            !window.confirm(
                `Hapus SEMUA jadwal mapel untuk ${scope}? Tindakan ini tidak dapat dibatalkan.`,
            )
        ) {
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

    const handleTeacherFilterChange = (value: string) => {
        router.get(
            teacherClassrooms.index.url({
                query: value === 'all' ? {} : { teacher_id: Number(value) },
            }),
            {},
            { preserveScroll: true },
        );
    };

    const todayDateLabel = new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(new Date());

    const visibleClassrooms = useMemo(() => {
        if (selectedClassCode === 'all') {
            return classrooms;
        }
        return classrooms.filter(
            (c) => (c.class_code ?? '') === selectedClassCode,
        );
    }, [classrooms, selectedClassCode]);

    const scheduleByDay = useMemo(() => {
        const allEntries = visibleClassrooms.flatMap(expandClassroomSlots);
        const byDay = new Map<string, DailyTeacherEntry[]>();

        for (const day of DAYS) {
            byDay.set(day, []);
        }

        for (const entry of allEntries) {
            const normalizedDay =
                DAYS.find((d) => d.toLowerCase() === entry.day.toLowerCase()) ??
                entry.day;

            const bucket = byDay.get(normalizedDay) ?? [];
            bucket.push(entry);
            byDay.set(normalizedDay, bucket);
        }

        return DAYS.filter(
            (day) => day !== 'Sabtu' || (byDay.get('Sabtu')?.length ?? 0) > 0,
        ).map((day) => ({
            day,
            isToday: day.toLowerCase() === todayDay.toLowerCase(),
            entries: (byDay.get(day) ?? []).sort(
                (a, b) =>
                    a.start.localeCompare(b.start) ||
                    (a.classroom.class_code ?? '').localeCompare(
                        b.classroom.class_code ?? '',
                    ),
            ),
        }));
    }, [todayDay, visibleClassrooms]);

    const totalEntries = scheduleByDay.reduce(
        (sum, d) => sum + d.entries.length,
        0,
    );

    return (
        <>
            <Head title="Jadwal Pelajaran | Sistem Absensi SMKS Al-Madani" />

            <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <CalendarDays className="size-6 text-[#1e40af]" />
                            <h1 className="text-xl font-extrabold tracking-tight text-slate-800 sm:text-2xl dark:text-white">
                                {isScheduleManager
                                    ? selectedTeacher
                                        ? `Jadwal Mengajar: ${selectedTeacher.name}`
                                        : 'Kelola Jadwal Pelajaran'
                                    : 'Jadwal Mengajar Guru'}
                            </h1>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                            {isScheduleManager
                                ? 'Atur jadwal mata pelajaran harian dari Senin sampai Jumat untuk setiap kelas.'
                                : 'Daftar jadwal mengajar mingguan terpadu dari hari Senin sampai Jumat.'}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 shadow-2xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                            <Clock className="size-3.5 text-emerald-600" />
                            {todayDateLabel}
                        </span>

                        {!isScheduleManager && (
                            <Button
                                asChild
                                size="sm"
                                className="bg-[#168a53] text-white hover:bg-[#137546]"
                            >
                                <Link href={teacherAttendance.index()}>
                                    <ScanBarcode className="mr-1.5 size-4" />
                                    Scan & Absensi Siswa
                                </Link>
                            </Button>
                        )}

                        {isScheduleManager && (
                            <>
                                {classrooms.length > 0 && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="border-rose-200 text-rose-600 hover:bg-rose-50"
                                        onClick={handleDeleteAll}
                                    >
                                        <Trash2 className="mr-1.5 size-4" />
                                        Hapus Semua
                                    </Button>
                                )}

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
                                            Tambah Jadwal
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
                                        <form onSubmit={handleSubmit}>
                                            <DialogHeader>
                                                <DialogTitle>
                                                    {editingId
                                                        ? 'Edit Jadwal Pelajaran'
                                                        : 'Tambah Jadwal Pelajaran'}
                                                </DialogTitle>
                                                <DialogDescription>
                                                    Tentukan guru pengampu,
                                                    kelas, mata pelajaran, serta
                                                    hari dan jam mulai–selesai.
                                                </DialogDescription>
                                            </DialogHeader>

                                            <div className="grid gap-4 py-4">
                                                <div className="grid gap-1.5">
                                                    <Label>Guru Pengampu</Label>
                                                    <Select
                                                        value={data.teacher_id}
                                                        onValueChange={(v) =>
                                                            setData(
                                                                'teacher_id',
                                                                v,
                                                            )
                                                        }
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Pilih guru" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {teachers.map(
                                                                (t) => (
                                                                    <SelectItem
                                                                        key={
                                                                            t.id
                                                                        }
                                                                        value={String(
                                                                            t.id,
                                                                        )}
                                                                    >
                                                                        {t.name}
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

                                                <div className="grid grid-cols-2 gap-3">
                                                    <div className="grid gap-1.5">
                                                        <Label htmlFor="name">
                                                            Mata Pelajaran
                                                        </Label>
                                                        <Input
                                                            id="name"
                                                            required
                                                            value={data.name}
                                                            onChange={(e) =>
                                                                setData(
                                                                    'name',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            placeholder="Contoh: DDPK"
                                                        />
                                                        <InputError
                                                            message={
                                                                errors.name
                                                            }
                                                        />
                                                    </div>

                                                    <div className="grid gap-1.5">
                                                        <Label htmlFor="class_code">
                                                            Kelas
                                                        </Label>
                                                        <Input
                                                            id="class_code"
                                                            required
                                                            value={
                                                                data.class_code
                                                            }
                                                            onChange={(e) =>
                                                                setData(
                                                                    'class_code',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            placeholder="10-RPL"
                                                        />
                                                        <InputError
                                                            message={
                                                                errors.class_code
                                                            }
                                                        />
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-3">
                                                    <div className="grid gap-1.5">
                                                        <Label htmlFor="course_code">
                                                            Kode Mapel
                                                        </Label>
                                                        <Input
                                                            id="course_code"
                                                            value={
                                                                data.course_code
                                                            }
                                                            onChange={(e) =>
                                                                setData(
                                                                    'course_code',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                        />
                                                    </div>
                                                    <div className="grid gap-1.5">
                                                        <Label htmlFor="credits">
                                                            Jumlah JP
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

                                                <div className="space-y-2">
                                                    <div className="flex items-center justify-between">
                                                        <Label>
                                                            Hari & Jam Pelajaran
                                                        </Label>
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={
                                                                addScheduleSlot
                                                            }
                                                        >
                                                            <Plus className="mr-1 size-3.5" />
                                                            Tambah Hari/Jam
                                                        </Button>
                                                    </div>

                                                    {data.schedule_slots.map(
                                                        (slot, index) => (
                                                            <div
                                                                key={index}
                                                                className="grid grid-cols-12 items-end gap-2 rounded-lg border p-2.5"
                                                            >
                                                                <div className="col-span-4 grid gap-1">
                                                                    <Label className="text-[11px]">
                                                                        Hari
                                                                    </Label>
                                                                    <Select
                                                                        value={
                                                                            slot.day_of_week
                                                                        }
                                                                        onValueChange={(
                                                                            v,
                                                                        ) =>
                                                                            updateScheduleSlot(
                                                                                index,
                                                                                'day_of_week',
                                                                                v,
                                                                            )
                                                                        }
                                                                    >
                                                                        <SelectTrigger className="h-8 text-xs">
                                                                            <SelectValue />
                                                                        </SelectTrigger>
                                                                        <SelectContent>
                                                                            {DAYS.map(
                                                                                (
                                                                                    d,
                                                                                ) => (
                                                                                    <SelectItem
                                                                                        key={
                                                                                            d
                                                                                        }
                                                                                        value={
                                                                                            d
                                                                                        }
                                                                                    >
                                                                                        {
                                                                                            d
                                                                                        }
                                                                                    </SelectItem>
                                                                                ),
                                                                            )}
                                                                        </SelectContent>
                                                                    </Select>
                                                                </div>
                                                                <div className="col-span-3 grid gap-1">
                                                                    <Label className="text-[11px]">
                                                                        Mulai
                                                                    </Label>
                                                                    <Input
                                                                        type="time"
                                                                        className="h-8 text-xs"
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
                                                                <div className="col-span-3 grid gap-1">
                                                                    <Label className="text-[11px]">
                                                                        Selesai
                                                                    </Label>
                                                                    <Input
                                                                        type="time"
                                                                        className="h-8 text-xs"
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
                                                                <div className="col-span-2 flex justify-end">
                                                                    {data
                                                                        .schedule_slots
                                                                        .length >
                                                                        1 && (
                                                                        <Button
                                                                            type="button"
                                                                            variant="ghost"
                                                                            size="sm"
                                                                            className="h-8 px-2 text-rose-600"
                                                                            onClick={() =>
                                                                                removeScheduleSlot(
                                                                                    index,
                                                                                )
                                                                            }
                                                                        >
                                                                            <Trash2 className="size-3.5" />
                                                                        </Button>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        ),
                                                    )}
                                                    <InputError
                                                        message={
                                                            errors.schedule_slots
                                                        }
                                                    />
                                                </div>
                                            </div>

                                            <DialogFooter>
                                                <Button
                                                    type="submit"
                                                    disabled={processing}
                                                >
                                                    {processing && <Spinner />}
                                                    {editingId
                                                        ? 'Simpan Perubahan'
                                                        : 'Simpan Jadwal'}
                                                </Button>
                                            </DialogFooter>
                                        </form>
                                    </DialogContent>
                                </Dialog>
                            </>
                        )}
                    </div>
                </div>

                {/* Filters for Schedule Manager or multi-class teachers */}
                {(isScheduleManager || classGroups.length > 0) && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setSelectedClassCode('all')}
                                className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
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
                                        setSelectedClassCode(group.class_code)
                                    }
                                    className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                                        selectedClassCode === group.class_code
                                            ? 'border-[#1e40af] bg-[#1e40af] text-white'
                                            : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                                    }`}
                                >
                                    {group.class_code}
                                </button>
                            ))}
                        </div>

                        {isScheduleManager && teachers.length > 0 && (
                            <div className="w-full sm:w-64">
                                <Select
                                    value={
                                        selectedTeacherId
                                            ? String(selectedTeacherId)
                                            : 'all'
                                    }
                                    onValueChange={handleTeacherFilterChange}
                                >
                                    <SelectTrigger className="h-9 text-xs">
                                        <SelectValue placeholder="Filter guru pengampu" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            Semua Guru
                                        </SelectItem>
                                        {teachers.map((t) => (
                                            <SelectItem
                                                key={t.id}
                                                value={String(t.id)}
                                            >
                                                {t.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                    </div>
                )}

                {canManageAllClasses && !isScheduleManager ? (
                    <Card>
                        <CardContent className="flex flex-wrap items-center justify-between gap-4 py-6">
                            <div className="text-sm text-muted-foreground">
                                Akun Koordinator Absensi tidak memiliki jadwal
                                mengajar khusus. Silakan kelola sesi dan scan
                                barcode seluruh kelas melalui menu Scan &
                                Absensi.
                            </div>
                            <Button
                                asChild
                                className="bg-[#168a53] text-white hover:bg-[#137546]"
                            >
                                <Link href={teacherAttendance.index()}>
                                    <ScanBarcode className="mr-2 size-4" />
                                    Buka Scan & Absensi
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                ) : totalEntries === 0 ? (
                    <Card>
                        <CardContent className="py-12 text-center text-sm text-muted-foreground">
                            Belum ada jadwal mata pelajaran yang tercatat.
                        </CardContent>
                    </Card>
                ) : (
                    <Card className="overflow-hidden">
                        <CardHeader className="border-b bg-slate-50/70 py-4 dark:bg-slate-900/60">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <CardTitle className="text-base">
                                    Jadwal Mingguan Terpadu
                                    {selectedClassCode !== 'all'
                                        ? ` — Kelas ${selectedClassCode}`
                                        : ''}
                                </CardTitle>
                                <span className="text-xs font-medium text-muted-foreground">
                                    Senin – Jumat
                                </span>
                            </div>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="border-b bg-slate-100/80 text-xs font-bold text-slate-600 uppercase dark:bg-slate-800/70 dark:text-slate-300">
                                        <tr>
                                            <th className="w-44 px-4 py-3">
                                                Jam Mulai – Selesai
                                            </th>
                                            <th className="px-4 py-3">
                                                Mata Pelajaran
                                            </th>
                                            <th className="w-28 px-4 py-3">
                                                Kelas
                                            </th>
                                            {isScheduleManager && (
                                                <th className="px-4 py-3">
                                                    Guru Pengampu
                                                </th>
                                            )}
                                            <th className="w-28 px-4 py-3">
                                                Ruang
                                            </th>
                                            {isScheduleManager && (
                                                <th className="w-28 px-4 py-3 text-right">
                                                    Aksi
                                                </th>
                                            )}
                                        </tr>
                                    </thead>

                                    {scheduleByDay.map((group) => (
                                        <tbody
                                            key={group.day}
                                            className="divide-y border-b last:border-b-0"
                                        >
                                            <tr
                                                className={
                                                    group.isToday
                                                        ? 'bg-[#eef4ff] dark:bg-blue-950/60'
                                                        : 'bg-slate-50 dark:bg-slate-900/50'
                                                }
                                            >
                                                <td
                                                    colSpan={
                                                        isScheduleManager
                                                            ? 6
                                                            : 4
                                                    }
                                                    className="px-4 py-2.5"
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-xs font-extrabold tracking-wider text-slate-800 uppercase dark:text-white">
                                                            Hari {group.day}
                                                        </span>
                                                        {group.isToday && (
                                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                                                                <CheckCircle2 className="size-3" />
                                                                Hari Ini
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>

                                            {group.entries.length === 0 ? (
                                                <tr>
                                                    <td
                                                        colSpan={
                                                            isScheduleManager
                                                                ? 6
                                                                : 4
                                                        }
                                                        className="px-4 py-3 text-xs text-muted-foreground italic"
                                                    >
                                                        Tidak ada jadwal pada
                                                        hari {group.day}.
                                                    </td>
                                                </tr>
                                            ) : (
                                                group.entries.map((entry) => (
                                                    <tr
                                                        key={entry.key}
                                                        className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                                                    >
                                                        <td className="px-4 py-3 font-mono text-xs font-bold whitespace-nowrap text-emerald-700 dark:text-emerald-400">
                                                            {entry.start &&
                                                            entry.end
                                                                ? `${entry.start} – ${entry.end}`
                                                                : entry.start ||
                                                                  '-'}
                                                        </td>
                                                        <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-100">
                                                            {
                                                                entry.classroom
                                                                    .name
                                                            }
                                                        </td>
                                                        <td className="px-4 py-3 text-xs font-bold whitespace-nowrap text-[#1e40af] dark:text-blue-300">
                                                            {entry.classroom
                                                                .class_code ??
                                                                '-'}
                                                        </td>
                                                        {isScheduleManager && (
                                                            <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                                                                {entry.classroom
                                                                    .teacher
                                                                    ?.name ??
                                                                    '-'}
                                                            </td>
                                                        )}
                                                        <td className="px-4 py-3 text-xs whitespace-nowrap text-slate-500">
                                                            {entry.classroom
                                                                .room ?? '-'}
                                                        </td>
                                                        {isScheduleManager && (
                                                            <td className="px-4 py-2 text-right whitespace-nowrap">
                                                                <div className="inline-flex items-center gap-1">
                                                                    <Button
                                                                        type="button"
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        className="h-7 px-2"
                                                                        onClick={() =>
                                                                            openEdit(
                                                                                entry.classroom,
                                                                            )
                                                                        }
                                                                    >
                                                                        <Pencil className="size-3.5" />
                                                                    </Button>
                                                                    <Button
                                                                        type="button"
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        className="h-7 px-2 text-rose-600"
                                                                        onClick={() =>
                                                                            handleDelete(
                                                                                entry.classroom,
                                                                            )
                                                                        }
                                                                    >
                                                                        <Trash2 className="size-3.5" />
                                                                    </Button>
                                                                </div>
                                                            </td>
                                                        )}
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    ))}
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </>
    );
}

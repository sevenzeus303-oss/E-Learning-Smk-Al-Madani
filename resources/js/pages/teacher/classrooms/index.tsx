import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    BookOpen,
    Building2,
    Calendar,
    CalendarDays,
    CheckCircle2,
    ClipboardCheck,
    Clock,
    GraduationCap,
    Hash,
    LogIn,
    Monitor,
    Pencil,
    Plus,
    RotateCcw,
    Search,
    Trash2,
    Users,
    Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import InputError from '@/components/input-error';
import { PaginationBar } from '@/components/pagination-bar';
import { ScheduleColorLegend } from '@/components/schedule-color-legend';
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
import { resolveScheduleTheme } from '@/lib/schedule-theme';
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

type DeleteConfirmState =
    | { type: 'single'; classroom: ClassroomSummary }
    | { type: 'all'; scopeLabel: string }
    | null;

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const DEFAULT_CLASS_CODES = [
    '10-RPL',
    '10-TKJ',
    '11-RPL',
    '11-TKJ',
    '12-RPL',
    '12-TKJ',
];
const DAY_ORDER: Record<string, number> = {
    Senin: 1,
    Selasa: 2,
    Rabu: 3,
    Kamis: 4,
    Jumat: 5,
    Sabtu: 6,
    Minggu: 7,
};
const PAGE_SIZE = 12;

function slotsFor(classroom: ClassroomSummary) {
    if (classroom.schedule_slots && classroom.schedule_slots.length > 0) {
        return classroom.schedule_slots;
    }

    if (classroom.day_of_week) {
        return [
            {
                day_of_week: classroom.day_of_week,
                start_time: classroom.start_time ?? '08:00',
                end_time: classroom.end_time ?? '10:30',
            },
        ];
    }

    return [];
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
    const { auth } = usePage().props;
    const currentTeacherName = auth.user?.name ?? null;

    const [open, setOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [selectedClassCode, setSelectedClassCode] = useState('all');
    const [selectedDay, setSelectedDay] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [deleteConfirm, setDeleteConfirm] =
        useState<DeleteConfirmState>(null);
    const [deleting, setDeleting] = useState(false);

    const handleSearchChange = (value: string) => {
        setSearchQuery(value);
        setCurrentPage(1);
    };

    const handleClassChange = (value: string) => {
        setSelectedClassCode(value);
        setCurrentPage(1);
    };

    const handleDayChange = (value: string) => {
        setSelectedDay(value);
        setCurrentPage(1);
    };

    const resetFilters = () => {
        setSearchQuery('');
        setSelectedClassCode('all');
        setSelectedDay('all');
        setCurrentPage(1);
    };

    const hasActiveFilter =
        searchQuery.trim() !== '' ||
        selectedClassCode !== 'all' ||
        selectedDay !== 'all';

    const availableClassCodes = useMemo(() => {
        if (classGroups.length > 0) {
            return classGroups.map((group) => group.class_code);
        }

        const distinct = Array.from(
            new Set(
                classrooms
                    .map((item) => item.class_code?.trim())
                    .filter((code): code is string => Boolean(code)),
            ),
        ).sort();

        return distinct.length > 0 ? distinct : DEFAULT_CLASS_CODES;
    }, [classGroups, classrooms]);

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
        const slots = slotsFor(classroom);
        const normalizedSlots =
            slots.length > 0
                ? slots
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
            day_of_week: normalizedSlots[0].day_of_week,
            start_time: normalizedSlots[0].start_time,
            end_time: normalizedSlots[0].end_time,
            schedule_slots: normalizedSlots,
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
        setDeleteConfirm({ type: 'single', classroom });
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

        setDeleteConfirm({ type: 'all', scopeLabel: scope });
    };

    const confirmDeleteAction = () => {
        if (!deleteConfirm) {
            return;
        }

        setDeleting(true);

        if (deleteConfirm.type === 'single') {
            router.delete(
                teacherClassrooms.destroy.url(deleteConfirm.classroom.id),
                {
                    preserveScroll: true,
                    onFinish: () => {
                        setDeleting(false);
                        setDeleteConfirm(null);
                    },
                },
            );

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
            {
                preserveScroll: true,
                onFinish: () => {
                    setDeleting(false);
                    setDeleteConfirm(null);
                },
            },
        );
    };

    const todayDateLabel = new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(new Date());

    const todaySlotsFor = (classroom: ClassroomSummary) =>
        slotsFor(classroom).filter(
            (slot) => slot.day_of_week.toLowerCase() === todayDay.toLowerCase(),
        );

    const matchesFilters = (classroom: ClassroomSummary): boolean => {
        if (
            selectedClassCode !== 'all' &&
            (classroom.class_code ?? '') !== selectedClassCode
        ) {
            return false;
        }

        if (selectedDay !== 'all') {
            const hasDay = slotsFor(classroom).some(
                (slot) =>
                    slot.day_of_week.toLowerCase() ===
                    selectedDay.toLowerCase(),
            );
            if (!hasDay) {
                return false;
            }
        }

        const q = searchQuery.trim().toLowerCase();
        if (q !== '') {
            const haystack = [
                classroom.name,
                classroom.subject ?? '',
                classroom.course_code ?? '',
                classroom.class_code ?? '',
                classroom.teacher?.name ?? currentTeacherName ?? '',
                classroom.room ?? '',
            ]
                .join(' ')
                .toLowerCase();

            if (!haystack.includes(q)) {
                return false;
            }
        }

        return true;
    };

    const sortClassrooms = (items: ClassroomSummary[]): ClassroomSummary[] => {
        return [...items].sort((a, b) => {
            const classCompare = (a.class_code ?? '').localeCompare(
                b.class_code ?? '',
            );
            if (classCompare !== 0) {
                return classCompare;
            }

            const slotA = slotsFor(a)[0];
            const slotB = slotsFor(b)[0];
            const dayCompare =
                (DAY_ORDER[slotA?.day_of_week ?? ''] ?? 99) -
                (DAY_ORDER[slotB?.day_of_week ?? ''] ?? 99);
            if (dayCompare !== 0) {
                return dayCompare;
            }

            return (slotA?.start_time ?? '').localeCompare(
                slotB?.start_time ?? '',
            );
        });
    };

    const filteredClassrooms = useMemo(
        () => sortClassrooms(classrooms.filter(matchesFilters)),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [
            classrooms,
            selectedClassCode,
            selectedDay,
            searchQuery,
            currentTeacherName,
        ],
    );

    const todayClassrooms = classrooms.filter(
        (classroom) => todaySlotsFor(classroom).length > 0,
    );
    const otherClassrooms = useMemo(
        () =>
            sortClassrooms(
                classrooms.filter(
                    (classroom) => todaySlotsFor(classroom).length === 0,
                ),
            ),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [classrooms, todayDay],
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

    const classCount = (classCode: string) =>
        classrooms.filter((c) => (c.class_code ?? '') === classCode).length;

    // Paginated slices (12 cards per page)
    const managerTotalPages = Math.max(
        1,
        Math.ceil(filteredClassrooms.length / PAGE_SIZE),
    );
    const safeManagerPage = Math.min(currentPage, managerTotalPages);
    const paginatedManagerClassrooms = filteredClassrooms.slice(
        (safeManagerPage - 1) * PAGE_SIZE,
        safeManagerPage * PAGE_SIZE,
    );

    const teacherListSource = hasActiveFilter
        ? filteredClassrooms
        : otherClassrooms;
    const teacherTotalPages = Math.max(
        1,
        Math.ceil(teacherListSource.length / PAGE_SIZE),
    );
    const safeTeacherPage = Math.min(currentPage, teacherTotalPages);
    const paginatedTeacherClassrooms = teacherListSource.slice(
        (safeTeacherPage - 1) * PAGE_SIZE,
        safeTeacherPage * PAGE_SIZE,
    );

    return (
        <>
            <Head title="Jadwal Mata Pelajaran Guru | Sistem Absensi SMKS Al-Madani" />

            <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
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
                                  : 'Kelola jadwal kelas dan buka sesi presensi barcode siswa.'}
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

                {!canManageAllClasses && <ScheduleColorLegend />}

                {/* Search Bar & Class/Day Filters */}
                {!canManageAllClasses && classrooms.length > 0 && (
                    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="relative min-w-60 flex-1">
                                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                                <Input
                                    value={searchQuery}
                                    onChange={(e) =>
                                        handleSearchChange(e.target.value)
                                    }
                                    placeholder="Cari mata pelajaran, kelas, nama guru, atau ruang..."
                                    className="pl-9"
                                    autoComplete="off"
                                />
                            </div>

                            <Select
                                value={selectedClassCode}
                                onValueChange={handleClassChange}
                            >
                                <SelectTrigger className="w-full sm:w-44">
                                    <SelectValue placeholder="Semua Kelas" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua Kelas ({classrooms.length})
                                    </SelectItem>
                                    {availableClassCodes.map((code) => (
                                        <SelectItem key={code} value={code}>
                                            Kelas {code} ({classCount(code)})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select
                                value={selectedDay}
                                onValueChange={handleDayChange}
                            >
                                <SelectTrigger className="w-full sm:w-40">
                                    <SelectValue placeholder="Semua Hari" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua Hari
                                    </SelectItem>
                                    {DAYS.map((day) => (
                                        <SelectItem key={day} value={day}>
                                            {day}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            {hasActiveFilter && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={resetFilters}
                                    className="h-9"
                                >
                                    <RotateCcw className="mr-1.5 size-3.5" />
                                    Reset Filter
                                </Button>
                            )}
                        </div>

                        {isScheduleManager && (
                            <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                                <button
                                    type="button"
                                    onClick={() => handleClassChange('all')}
                                    className={`rounded-full border px-3.5 py-1 text-xs font-bold transition ${
                                        selectedClassCode === 'all'
                                            ? 'border-[#1e40af] bg-[#1e40af] text-white'
                                            : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                    }`}
                                >
                                    Semua Kelas
                                </button>
                                {classGroups.map((group) => (
                                    <button
                                        key={group.class_code}
                                        type="button"
                                        onClick={() =>
                                            handleClassChange(group.class_code)
                                        }
                                        className={`rounded-full border px-3.5 py-1 text-xs font-bold transition ${
                                            selectedClassCode ===
                                            group.class_code
                                                ? 'border-[#1e40af] bg-[#1e40af] text-white'
                                                : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                        }`}
                                    >
                                        {group.class_code}
                                        <span
                                            className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] ${
                                                selectedClassCode ===
                                                group.class_code
                                                    ? 'bg-white/20'
                                                    : 'bg-white text-slate-500 dark:bg-slate-900 dark:text-slate-400'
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
                                    className="ml-auto border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400 dark:hover:bg-rose-950/40"
                                    onClick={handleDeleteAll}
                                >
                                    <Trash2 className="mr-1.5 size-3.5" />
                                    Hapus Semua Mapel
                                </Button>
                            </div>
                        )}
                    </div>
                )}

                {/* Schedule manager: paginated schedule list */}
                {isScheduleManager && (
                    <section className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
                            <h2 className="text-base font-bold text-slate-800 dark:text-white">
                                {selectedClassCode === 'all'
                                    ? 'Daftar Jadwal Seluruh Kelas'
                                    : `Daftar Jadwal Kelas ${selectedClassCode}`}
                                {selectedDay !== 'all'
                                    ? ` • Hari ${selectedDay}`
                                    : ''}
                            </h2>
                            <span className="rounded-full bg-[#1e40af] px-3 py-1 text-[11px] font-bold text-white">
                                {filteredClassrooms.length} Jadwal
                            </span>
                        </div>

                        {paginatedManagerClassrooms.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
                                {hasActiveFilter
                                    ? 'Tidak ada jadwal yang cocok dengan filter atau pencarian Anda.'
                                    : 'Belum ada jadwal mata pelajaran yang terdaftar.'}
                            </div>
                        ) : (
                            <>
                                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                                    {paginatedManagerClassrooms.map(
                                        (classroom) => (
                                            <TeacherScheduleCard
                                                key={classroom.id}
                                                classroom={classroom}
                                                fallbackTeacherName={
                                                    currentTeacherName
                                                }
                                                isToday={
                                                    todaySlotsFor(classroom)
                                                        .length > 0
                                                }
                                                isScheduleManager
                                                onEdit={openEdit}
                                                onDelete={handleDelete}
                                            />
                                        ),
                                    )}
                                </div>

                                <PaginationBar
                                    currentPage={safeManagerPage}
                                    totalItems={filteredClassrooms.length}
                                    pageSize={PAGE_SIZE}
                                    itemLabel="jadwal"
                                    onPageChange={setCurrentPage}
                                />
                            </>
                        )}
                    </section>
                )}

                {!isScheduleManager && !canManageAllClasses && (
                    <>
                        {!hasActiveFilter && (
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
                                        {groupedTodayClassrooms.map(
                                            (classroom) => (
                                                <TeacherScheduleCard
                                                    key={classroom.id}
                                                    classroom={classroom}
                                                    fallbackTeacherName={
                                                        currentTeacherName
                                                    }
                                                    isToday
                                                    isScheduleManager={
                                                        isScheduleManager
                                                    }
                                                />
                                            ),
                                        )}
                                    </div>
                                )}
                            </section>
                        )}

                        <section
                            className={`space-y-4 ${
                                !hasActiveFilter
                                    ? 'border-t border-slate-200 pt-6 dark:border-slate-800'
                                    : ''
                            }`}
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <Calendar className="size-4 text-blue-600 dark:text-blue-400" />
                                        <h2 className="text-base font-bold text-slate-800 dark:text-white">
                                            {hasActiveFilter
                                                ? 'Hasil Pencarian & Filter Jadwal'
                                                : 'Jadwal Mata Pelajaran Hari Lainnya'}
                                        </h2>
                                    </div>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        {hasActiveFilter
                                            ? 'Menampilkan jadwal yang sesuai dengan filter kelas, hari, atau kata kunci.'
                                            : 'Daftar kelas ajar rutin mingguan selain hari ini.'}
                                    </p>
                                </div>
                                <span className="rounded-full bg-[#1e40af] px-3 py-1 text-[11px] font-bold text-white">
                                    {teacherListSource.length} Jadwal
                                </span>
                            </div>

                            {paginatedTeacherClassrooms.length === 0 ? (
                                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
                                    {hasActiveFilter
                                        ? 'Tidak ada jadwal yang cocok dengan pencarian atau filter.'
                                        : 'Belum ada kelas di hari lainnya.'}
                                </div>
                            ) : (
                                <>
                                    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                                        {paginatedTeacherClassrooms.map(
                                            (classroom) => (
                                                <TeacherScheduleCard
                                                    key={classroom.id}
                                                    classroom={classroom}
                                                    fallbackTeacherName={
                                                        currentTeacherName
                                                    }
                                                    isToday={
                                                        todaySlotsFor(classroom)
                                                            .length > 0
                                                    }
                                                    isScheduleManager={
                                                        isScheduleManager
                                                    }
                                                />
                                            ),
                                        )}
                                    </div>

                                    <PaginationBar
                                        currentPage={safeTeacherPage}
                                        totalItems={teacherListSource.length}
                                        pageSize={PAGE_SIZE}
                                        itemLabel="jadwal"
                                        onPageChange={setCurrentPage}
                                    />
                                </>
                            )}
                        </section>
                    </>
                )}
            </div>

            {/* Internal Confirmation Modal for Deleting Schedule(s) */}
            <Dialog
                open={deleteConfirm !== null}
                onOpenChange={(nextOpen) => {
                    if (!nextOpen && !deleting) {
                        setDeleteConfirm(null);
                    }
                }}
            >
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-950/70 dark:text-rose-300">
                            <AlertTriangle className="size-5" />
                        </div>
                        <DialogTitle>
                            {deleteConfirm?.type === 'all'
                                ? 'Hapus Semua Jadwal Mata Pelajaran?'
                                : 'Hapus Jadwal Kelas?'}
                        </DialogTitle>
                        <DialogDescription>
                            {deleteConfirm?.type === 'all' ? (
                                <>
                                    Anda akan menghapus{' '}
                                    <strong>SEMUA jadwal mata pelajaran</strong>{' '}
                                    untuk{' '}
                                    <strong>{deleteConfirm.scopeLabel}</strong>.
                                    Tindakan ini tidak dapat dibatalkan.
                                </>
                            ) : (
                                <>
                                    Jadwal{' '}
                                    <strong>
                                        {deleteConfirm?.classroom.name}
                                    </strong>{' '}
                                    untuk kelas{' '}
                                    <strong>
                                        {deleteConfirm?.classroom.class_code ??
                                            '-'}
                                    </strong>{' '}
                                    akan dihapus secara permanen.
                                </>
                            )}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={deleting}
                            onClick={() => setDeleteConfirm(null)}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            disabled={deleting}
                            onClick={confirmDeleteAction}
                        >
                            {deleting && <Spinner />}
                            Ya, Hapus Jadwal
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

function TeacherScheduleCard({
    classroom,
    fallbackTeacherName,
    isToday,
    isScheduleManager,
    onEdit,
    onDelete,
}: {
    classroom: ClassroomSummary;
    fallbackTeacherName?: string | null;
    isToday: boolean;
    isScheduleManager: boolean;
    onEdit?: (classroom: ClassroomSummary) => void;
    onDelete?: (classroom: ClassroomSummary) => void;
}) {
    const slots = slotsFor(classroom);
    const teacherName = classroom.teacher?.name ?? fallbackTeacherName ?? null;
    const theme = resolveScheduleTheme({
        teacherName,
        subjectName: classroom.name,
        courseCode: classroom.course_code,
    });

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
        <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
            {/* Full-width top official color accent strip */}
            <div
                className="h-1.5 w-full shrink-0 border-b border-black/5 dark:border-white/10"
                style={{ backgroundColor: theme.hex }}
            />

            {/* Uniform Neutral Header */}
            <div
                className={`flex flex-col justify-between border-b border-slate-100 p-5 dark:border-slate-800 ${
                    classroom.teacher
                        ? 'min-h-[8.25rem]'
                        : 'min-h-[7.25rem]'
                }`}
            >
                <div className="flex items-center justify-between gap-2">
                    <span
                        className={`inline-flex min-w-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase ${theme.badgeClass}`}
                    >
                        <span
                            className={`size-2 shrink-0 rounded-full ${theme.swatchRingClass}`}
                            style={{ backgroundColor: theme.hex }}
                        />
                        <span className="truncate">
                            {theme.code === 'BL' ? 'BL/BK' : theme.code} •{' '}
                            {isToday ? 'Kelas Aktif' : 'Kelas Teori'}
                        </span>
                    </span>

                    {isToday ? (
                        <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-2xs">
                            <CheckCircle2 className="size-3" />
                            Hari Ini
                        </span>
                    ) : (
                        <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                            <Calendar className="size-3" />
                            {uniqueDays.length > 1
                                ? `${uniqueDays.length} Hari`
                                : (uniqueDays[0] ?? 'Terjadwal')}
                        </span>
                    )}
                </div>

                <div className="mt-3.5 flex items-start gap-3">
                    <span
                        className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl ${theme.iconBoxClass}`}
                    >
                        <BookOpen className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                        <h3
                            className="line-clamp-2 text-base leading-snug font-extrabold tracking-tight text-slate-900 uppercase sm:text-lg dark:text-white"
                            title={classroom.name}
                        >
                            {classroom.name}
                        </h3>
                        <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                            <GraduationCap className="size-3.5 shrink-0" />
                            <span>Kelas: {classroom.class_code ?? '-'}</span>
                        </div>
                        {classroom.teacher && (
                            <div className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                                <Users className="size-3.5 shrink-0" />
                                <span className="truncate">
                                    Guru: {classroom.teacher.name}
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="divide-y divide-slate-100 px-5 py-2 text-xs dark:divide-slate-800">
                <div className="flex items-start justify-between gap-3 py-2.5">
                    <span className="flex shrink-0 items-center gap-2 text-slate-500 dark:text-slate-400">
                        <Clock className="size-3.5 text-slate-400" />
                        {isToday ? 'Waktu:' : 'Hari & Jam:'}
                    </span>
                    <span className="text-right font-bold text-slate-800 dark:text-slate-100">
                        {scheduleText || '-'}
                    </span>
                </div>

                <div className="flex items-center justify-between py-2.5">
                    <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                        <Users className="size-3.5 text-slate-400" />
                        Siswa Terdaftar:
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                        {classroom.students_count ?? 0} Siswa
                    </span>
                </div>

                <div className="flex items-center justify-between py-2.5">
                    <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                        <Hash className="size-3.5 text-slate-400" />
                        Kode Mapel:
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                        {classroom.course_code ?? classroom.id}
                    </span>
                </div>

                <div className="flex items-center justify-between py-2.5">
                    <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                        <BookOpen className="size-3.5 text-slate-400" />
                        Jam Pelajaran:
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                        {classroom.credits ?? 3} JP
                    </span>
                </div>

                <div className="flex items-center justify-between py-2.5">
                    <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                        <Monitor className="size-3.5 text-slate-400" />
                        Ruang:
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                        {classroom.room ?? '-'}
                    </span>
                </div>

                <div className="flex items-center justify-between py-2.5">
                    <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                        <Building2 className="size-3.5 text-slate-400" />
                        Sekolah:
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                        SMKS Al-Madani
                    </span>
                </div>
            </div>

            {!isScheduleManager && (
                <div className="mt-auto px-5 pt-2 pb-5">
                    <Link
                        href={teacherClassrooms.show(classroom.id)}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#168a53] py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#137546]"
                    >
                        <LogIn className="size-4" />
                        Masuk Kelas & Kelola Absen
                    </Link>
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
                            className="border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400 dark:hover:bg-rose-950/40"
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

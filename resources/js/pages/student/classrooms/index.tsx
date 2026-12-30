import { Head, Link } from '@inertiajs/react';
import {
    BookOpen,
    Calendar,
    CalendarDays,
    CheckCircle2,
    Clock,
    GraduationCap,
    Monitor,
    Printer,
    QrCode,
    User,
    Zap,
} from 'lucide-react';
import { ScheduleColorLegend } from '@/components/schedule-color-legend';
import { Button } from '@/components/ui/button';
import { resolveScheduleTheme } from '@/lib/schedule-theme';
import studentAttendance from '@/routes/student/attendance';
import studentSchedule from '@/routes/student/schedule';
import type { ClassroomSummary } from '@/types/elearning';

type Props = {
    classrooms: ClassroomSummary[];
    todayDay: string;
};

type ScheduleSlot = {
    id: string;
    day: string;
    start: string;
    end: string;
    credits: number;
    classroom: ClassroomSummary;
};

type ScheduleSubject = {
    key: string;
    name: string;
    classCode: string | null;
    courseCode: string | null;
    room: string | null;
    teacherName: string;
    slots: ScheduleSlot[];
    totalCredits: number;
    primary: ClassroomSummary;
};

type ScheduleDay = {
    day: string;
    subjects: ScheduleSubject[];
};

const PRACTICE_SUBJECTS = ['DDPK'];

function isPracticeSubject(name: string): boolean {
    const normalized = name.trim().toUpperCase();

    return PRACTICE_SUBJECTS.some((subject) => normalized.startsWith(subject));
}

const DAY_ORDER: Record<string, number> = {
    Senin: 1,
    Selasa: 2,
    Rabu: 3,
    Kamis: 4,
    Jumat: 5,
    Sabtu: 6,
    Minggu: 7,
};

function dayOrder(day: string): number {
    const normalized = day.charAt(0).toUpperCase() + day.slice(1).toLowerCase();

    return DAY_ORDER[normalized] ?? 99;
}

function slotSort(a: ScheduleSlot, b: ScheduleSlot): number {
    return dayOrder(a.day) - dayOrder(b.day) || a.start.localeCompare(b.start);
}

function buildScheduleDays(
    classrooms: ClassroomSummary[],
    filter: (day: string) => boolean,
): ScheduleDay[] {
    const dayMap = new Map<string, Map<string, ScheduleSubject>>();

    for (const classroom of classrooms) {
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

        const matchingSlots = rawSlots.filter((slot) =>
            filter(slot.day_of_week ?? ''),
        );

        if (matchingSlots.length === 0) {
            continue;
        }

        const subjectKey = [
            classroom.name,
            classroom.class_code ?? '',
            classroom.teacher?.id ?? classroom.teacher?.name ?? '',
        ].join('|');

        for (const [idx, slot] of matchingSlots.entries()) {
            const day = slot.day_of_week;
            let subjects = dayMap.get(day);

            if (!subjects) {
                subjects = new Map<string, ScheduleSubject>();
                dayMap.set(day, subjects);
            }

            let subject = subjects.get(subjectKey);

            if (!subject) {
                subject = {
                    key: subjectKey,
                    name: classroom.name,
                    classCode: classroom.class_code ?? null,
                    courseCode: classroom.course_code ?? null,
                    room: classroom.room ?? null,
                    teacherName: classroom.teacher?.name ?? '-',
                    slots: [],
                    totalCredits: 0,
                    primary: classroom,
                };
                subjects.set(subjectKey, subject);
            }

            subject.slots.push({
                id: `${classroom.id}-${day}-${slot.start_time}-${idx}`,
                day,
                start: slot.start_time ?? '',
                end: slot.end_time ?? '',
                credits: classroom.credits ?? 1,
                classroom,
            });
        }
    }

    return Array.from(dayMap.entries())
        .map(([day, subjects]) => ({
            day,
            subjects: Array.from(subjects.values())
                .map((subject) => {
                    subject.slots.sort(slotSort);
                    subject.primary = subject.slots[0].classroom;

                    const uniqueClassrooms = new Map(
                        subject.slots.map((slot) => [
                            slot.classroom.id,
                            slot.classroom,
                        ]),
                    );
                    subject.totalCredits = Array.from(
                        uniqueClassrooms.values(),
                    ).reduce(
                        (total, classroom) => total + (classroom.credits ?? 1),
                        0,
                    );

                    return subject;
                })
                .sort((a, b) => slotSort(a.slots[0], b.slots[0])),
        }))
        .sort((a, b) => dayOrder(a.day) - dayOrder(b.day));
}

export default function StudentClassroomsIndex({
    classrooms,
    todayDay,
}: Props) {
    const todayDateLabel = new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(new Date());

    const isToday = (day: string) =>
        day.toLowerCase() === todayDay.toLowerCase();

    const todayDays = buildScheduleDays(classrooms, isToday);
    const otherDays = buildScheduleDays(classrooms, (day) => !isToday(day));
    const todaySubjectCount = todayDays[0]?.subjects.length ?? 0;
    const otherSubjectCount = otherDays.reduce(
        (total, day) => total + day.subjects.length,
        0,
    );

    return (
        <>
            <Head title="Jadwal Mata Pelajaran | Sistem Absensi SMKS Al-Madani" />

            <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
                {/* Page Header */}
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <CalendarDays className="size-6 text-emerald-600" />
                            <h1 className="text-xl font-extrabold tracking-tight text-slate-800 sm:text-2xl dark:text-white">
                                Jadwal Mata Pelajaran Siswa
                            </h1>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                            Daftar jadwal mata pelajaran aktif yang Anda ikuti
                            pada semester ini di SMKS Al-Madani.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 shadow-2xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                            <Clock className="size-3.5 text-emerald-600" />
                            {todayDateLabel}
                        </span>

                        <Button asChild size="sm">
                            <a
                                href={studentSchedule.print.url()}
                                target="_blank"
                                rel="noreferrer"
                            >
                                <Printer className="mr-1.5 size-4" />
                                Cetak Jadwal
                            </a>
                        </Button>
                    </div>
                </div>

                <ScheduleColorLegend />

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
                            {todaySubjectCount} Mata Pelajaran
                        </span>
                    </div>

                    {todayDays.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
                            Tidak ada jadwal mata pelajaran yang terjadwal pada
                            hari {todayDay}.
                        </div>
                    ) : (
                        <div className="space-y-5">
                            {todayDays.map((day) => (
                                <DayScheduleCard
                                    key={day.day}
                                    dayGroup={day}
                                    isToday
                                    showAttendanceButton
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
                                <Calendar className="size-4 text-blue-600 dark:text-blue-400" />
                                <h2 className="text-base font-bold text-slate-800 dark:text-white">
                                    Jadwal Mata Pelajaran Hari Lainnya
                                </h2>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Daftar pembelajaran rutin mingguan untuk hari
                                selain hari ini.
                            </p>
                        </div>
                        <span className="rounded-full bg-[#1e40af] px-3 py-1 text-[11px] font-bold text-white">
                            {otherSubjectCount} Mata Pelajaran
                        </span>
                    </div>

                    {otherDays.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
                            Belum ada jadwal mata pelajaran di hari lainnya.
                        </div>
                    ) : (
                        <div className="space-y-5">
                            {otherDays.map((day) => (
                                <DayScheduleCard
                                    key={day.day}
                                    dayGroup={day}
                                    isToday={false}
                                />
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}

function DayScheduleCard({
    dayGroup,
    isToday,
    showAttendanceButton = false,
}: {
    dayGroup: ScheduleDay;
    isToday: boolean;
    showAttendanceButton?: boolean;
}) {
    const classCodes = Array.from(
        new Set(
            dayGroup.subjects
                .map((subject) => subject.classCode)
                .filter((code): code is string => Boolean(code)),
        ),
    );

    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
            {/* Day Header */}
            <div
                className={`p-5 text-white ${
                    isToday
                        ? 'bg-gradient-to-r from-[#6d28d9] to-[#7c3aed]'
                        : 'bg-gradient-to-r from-[#1e3a8a] to-[#2563eb]'
                }`}
            >
                <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase">
                        {isToday ? 'Jadwal Hari Ini' : 'Jadwal Harian'}
                    </span>
                    {isToday ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                            <CheckCircle2 className="size-3" />
                            Hari Ini
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#1e40af]">
                            <Calendar className="size-3" />
                            {dayGroup.day}
                        </span>
                    )}
                </div>

                <div className="mt-3 flex flex-wrap items-end justify-between gap-2">
                    <div>
                        <h3 className="text-lg font-extrabold tracking-tight uppercase sm:text-xl">
                            {dayGroup.day}
                        </h3>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/90">
                            <span className="flex items-center gap-1.5">
                                <BookOpen className="size-3.5" />
                                {dayGroup.subjects.length} Mata Pelajaran
                            </span>
                            {classCodes.length > 0 && (
                                <span className="flex items-center gap-1.5">
                                    <GraduationCap className="size-3.5" />
                                    Kelas: {classCodes.join(', ')}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Subject List */}
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {dayGroup.subjects.map((subject) => {
                    const isPractice = isPracticeSubject(subject.name);
                    const theme = resolveScheduleTheme({
                        teacherName: subject.teacherName,
                        subjectName: subject.name,
                        courseCode: subject.courseCode,
                    });

                    return (
                        <li
                            key={subject.key}
                            className="relative flex flex-col gap-3 py-4 pr-5 pl-6 transition hover:bg-slate-50/70 md:flex-row md:items-center md:justify-between dark:hover:bg-slate-800/40"
                        >
                            {/* Thin vertical official Excel color accent strip */}
                            <span
                                aria-hidden="true"
                                className="absolute top-3 bottom-3 left-2.5 w-1 rounded-full ring-1 ring-black/10 dark:ring-white/15"
                                style={{ backgroundColor: theme.hex }}
                            />

                            <div className="flex items-start gap-3.5 sm:gap-4">
                                <div className="w-28 shrink-0">
                                    <div className="space-y-0.5 text-xs font-bold text-slate-800 dark:text-slate-100">
                                        {subject.slots.map((slot) => (
                                            <div key={slot.id}>
                                                {slot.start}-{slot.end}
                                            </div>
                                        ))}
                                    </div>
                                    <div className="mt-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                                        {subject.totalCredits} JP
                                    </div>
                                </div>

                                <span
                                    className={`mt-0.5 hidden size-9 shrink-0 items-center justify-center rounded-xl sm:flex ${theme.iconBoxClass}`}
                                >
                                    <BookOpen className="size-4" />
                                </span>

                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h4 className="text-sm font-extrabold tracking-tight text-slate-900 uppercase dark:text-white">
                                            {subject.name}
                                        </h4>
                                        <span
                                            className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase ${theme.badgeClass}`}
                                            title={`${theme.label} (${theme.hex})`}
                                        >
                                            <span
                                                className={`size-2 shrink-0 rounded-full ${theme.swatchRingClass}`}
                                                style={{
                                                    backgroundColor: theme.hex,
                                                }}
                                            />
                                            <span>
                                                {theme.code === 'BL'
                                                    ? 'BL/BK'
                                                    : theme.code}
                                            </span>
                                        </span>
                                        <span
                                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                                isPractice
                                                    ? 'bg-violet-100 text-violet-800 dark:bg-violet-950/80 dark:text-violet-300'
                                                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                            }`}
                                        >
                                            {isPractice
                                                ? 'Kelas Praktik'
                                                : 'Kelas Teori'}
                                        </span>
                                    </div>
                                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                        <span>
                                            Kode:{' '}
                                            {subject.courseCode ??
                                                subject.primary.id}
                                        </span>
                                        <span>
                                            Kelas: {subject.classCode ?? '-'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex shrink-0 flex-col gap-1 pl-31.5 text-[11px] text-slate-600 sm:pl-44.5 md:items-end md:pl-0 md:text-right dark:text-slate-300">
                                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
                                    <span
                                        className={`size-2 shrink-0 rounded-full ${theme.swatchRingClass}`}
                                        style={{ backgroundColor: theme.hex }}
                                    />
                                    <User className="size-3.5 text-slate-400" />
                                    <span>{subject.teacherName}</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                    <Monitor className="size-3.5 text-slate-400" />
                                    <span>{subject.room ?? '-'}</span>
                                </span>
                            </div>
                        </li>
                    );
                })}
            </ul>

            {showAttendanceButton && (
                <div className="border-t border-slate-100 px-5 pt-4 pb-5 dark:border-slate-800">
                    <Link
                        href={studentAttendance.index()}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#168a53] py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#137546]"
                    >
                        <QrCode className="size-4" />
                        Tunjukkan QR Code Absensi
                    </Link>
                </div>
            )}
        </div>
    );
}

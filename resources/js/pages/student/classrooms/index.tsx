import { Head, Link } from '@inertiajs/react';
import {
    BookOpen,
    Building2,
    Calendar,
    CalendarDays,
    CheckCircle2,
    Clock,
    GraduationCap,
    Hash,
    Monitor,
    Printer,
    ScanBarcode,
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

type ScheduleGroup = {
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

function slotSort(a: ScheduleSlot, b: ScheduleSlot): number {
    return (
        (DAY_ORDER[a.day] ?? 99) - (DAY_ORDER[b.day] ?? 99) ||
        a.start.localeCompare(b.start)
    );
}

function timeToMinutes(value: string): number {
    const [hours, minutes] = value.split(':').map(Number);

    return (hours || 0) * 60 + (minutes || 0);
}

function pickTodayPrimary(slots: ScheduleSlot[]): ScheduleSlot {
    const now = new Date();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();

    return (
        slots.find(
            (slot) =>
                nowMinutes >= timeToMinutes(slot.start) &&
                nowMinutes <= timeToMinutes(slot.end),
        ) ??
        slots.find((slot) => timeToMinutes(slot.start) >= nowMinutes) ??
        slots[slots.length - 1]
    );
}

function buildScheduleGroups(
    classrooms: ClassroomSummary[],
    filter: (day: string) => boolean,
): ScheduleGroup[] {
    const groups = new Map<string, ScheduleGroup>();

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

        const key = [
            classroom.name,
            classroom.class_code ?? '',
            classroom.teacher?.id ?? classroom.teacher?.name ?? '',
        ].join('|');

        let group = groups.get(key);

        if (!group) {
            group = {
                key,
                name: classroom.name,
                classCode: classroom.class_code ?? null,
                courseCode: classroom.course_code ?? null,
                room: classroom.room ?? null,
                teacherName: classroom.teacher?.name ?? '-',
                slots: [],
                totalCredits: 0,
                primary: classroom,
            };
            groups.set(key, group);
        }

        for (const [idx, slot] of matchingSlots.entries()) {
            group.slots.push({
                id: `${classroom.id}-${slot.day_of_week}-${slot.start_time}-${idx}`,
                day: slot.day_of_week,
                start: slot.start_time ?? '',
                end: slot.end_time ?? '',
                credits: classroom.credits ?? 1,
                classroom,
            });
        }
        group.totalCredits += classroom.credits ?? 1;
    }

    return Array.from(groups.values())
        .map((group) => {
            group.slots.sort(slotSort);
            group.primary = group.slots[0].classroom;

            return group;
        })
        .sort((a, b) => slotSort(a.slots[0], b.slots[0]));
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
    const todayGroups = buildScheduleGroups(classrooms, isToday);
    todayGroups.forEach((group) => {
        group.primary = pickTodayPrimary(group.slots).classroom;
    });
    const otherGroups = buildScheduleGroups(classrooms, (day) => !isToday(day));

    return (
        <>
            <Head title="Jadwal Mata Pelajaran | Sistem Absensi SMKS Al-Madani" />

            <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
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

                {/* Section 1: Jadwal Mata Pelajaran Hari Ini */}
                <section className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Zap className="size-4 text-emerald-600" />
                            <h2 className="text-base font-bold text-slate-800 dark:text-white">
                                Jadwal Mata Pelajaran Hari Ini ({todayDay})
                            </h2>
                        </div>
                        <span className="rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white">
                            {todayGroups.length} Mata Pelajaran
                        </span>
                    </div>

                    {todayGroups.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
                            Tidak ada jadwal mata pelajaran yang terjadwal pada
                            hari {todayDay}.
                        </div>
                    ) : (
                        <div className="grid gap-6 lg:grid-cols-2">
                            {todayGroups.map((group) => (
                                <ScheduleCard
                                    key={group.key}
                                    group={group}
                                    isToday
                                />
                            ))}
                        </div>
                    )}
                </section>

                {/* Section 2: Jadwal Mata Pelajaran Hari Lainnya */}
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
                            {otherGroups.length} Mata Pelajaran
                        </span>
                    </div>

                    {otherGroups.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
                            Belum ada jadwal mata pelajaran di hari lainnya.
                        </div>
                    ) : (
                        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                            {otherGroups.map((group) => (
                                <ScheduleCard
                                    key={group.key}
                                    group={group}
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

function ScheduleCard({
    group,
    isToday,
}: {
    group: ScheduleGroup;
    isToday: boolean;
}) {
    const days = Array.from(new Set(group.slots.map((slot) => slot.day)));
    const dayLabel = days.length === 1 ? days[0] : `${days.length} Hari`;
    const isPractice = isPracticeSubject(group.name);
    const theme = resolveScheduleTheme({
        teacherName: group.teacherName,
        subjectName: group.name,
        courseCode: group.courseCode,
    });

    const renderSlot = (slot: ScheduleSlot) => (
        <span key={slot.id}>
            {slot.start}-{slot.end}
        </span>
    );

    return (
        <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
            {/* Full-width top official color accent strip */}
            <div
                className="h-1.5 w-full shrink-0 border-b border-black/5 dark:border-white/10"
                style={{ backgroundColor: theme.hex }}
            />

            {/* Uniform Neutral Header */}
            <div className="flex min-h-[7.25rem] flex-col justify-between border-b border-slate-100 p-5 dark:border-slate-800">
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
                            {isPractice
                                ? 'Kelas Praktek'
                                : isToday
                                  ? 'Kelas Gabung'
                                  : 'Kelas Teori'}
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
                            {dayLabel}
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
                            title={group.name}
                        >
                            {group.name}
                        </h3>
                        <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                            <GraduationCap className="size-3.5 shrink-0" />
                            <span>Kelas: {group.classCode ?? '-'}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Metadata Rows */}
            <div className="divide-y divide-slate-100 px-5 py-2 text-xs dark:divide-slate-800">
                <div className="flex items-start justify-between gap-3 py-2.5">
                    <span className="flex shrink-0 items-center gap-2 text-slate-500 dark:text-slate-400">
                        <Clock className="size-3.5 text-slate-400" />
                        {isToday ? 'Waktu:' : 'Hari & Jam:'}
                    </span>
                    {isToday ? (
                        <span className="flex flex-wrap justify-end gap-x-1.5 gap-y-1 font-bold text-slate-800 dark:text-slate-100">
                            {group.slots.map((slot, index) => (
                                <span key={slot.id}>
                                    {index > 0 && (
                                        <span className="mr-1 text-slate-300 dark:text-slate-600">
                                            •
                                        </span>
                                    )}
                                    {renderSlot(slot)}
                                </span>
                            ))}
                        </span>
                    ) : (
                        <div className="flex flex-col items-end gap-1 font-bold text-slate-800 dark:text-slate-100">
                            {days.map((day) => (
                                <div
                                    key={day}
                                    className="flex flex-wrap items-center justify-end gap-x-1.5"
                                >
                                    <span className="font-medium text-slate-500 dark:text-slate-400">
                                        {day},
                                    </span>
                                    {group.slots
                                        .filter((slot) => slot.day === day)
                                        .map((slot, index) => (
                                            <span key={slot.id}>
                                                {index > 0 && (
                                                    <span className="mr-1 text-slate-300 dark:text-slate-600">
                                                        •
                                                    </span>
                                                )}
                                                {renderSlot(slot)}
                                            </span>
                                        ))}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="flex items-center justify-between gap-2 py-2.5">
                    <span className="flex shrink-0 items-center gap-2 text-slate-500 dark:text-slate-400">
                        <User className="size-3.5 text-slate-400" />
                        Guru:
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-right font-bold text-slate-800 dark:text-slate-200">
                        <span
                            className={`size-2 shrink-0 rounded-full ${theme.swatchRingClass}`}
                            style={{ backgroundColor: theme.hex }}
                        />
                        <span>{group.teacherName}</span>
                    </span>
                </div>

                <div className="flex items-center justify-between py-2.5">
                    <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                        <Hash className="size-3.5 text-slate-400" />
                        Kode Mapel:
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                        {group.courseCode ?? group.primary.id}
                    </span>
                </div>

                <div className="flex items-center justify-between py-2.5">
                    <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                        <BookOpen className="size-3.5 text-slate-400" />
                        Jam Pelajaran:
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                        {group.totalCredits} JP
                    </span>
                </div>

                <div className="flex items-center justify-between py-2.5">
                    <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                        <Monitor className="size-3.5 text-slate-400" />
                        Ruang:
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                        {group.room ?? '-'}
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

            {/* Action Button */}
            <div className="mt-auto px-5 pt-2 pb-5">
                <Link
                    href={studentAttendance.index()}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#168a53] py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#137546]"
                >
                    <ScanBarcode className="size-4" />
                    Tunjukkan Barcode Absensi
                </Link>
            </div>
        </div>
    );
}

import { Head, Link } from '@inertiajs/react';
import {
    BookOpen,
    Building2,
    Calendar,
    CalendarDays,
    CheckCircle2,
    Clock,
    FileQuestion,
    FileText,
    GraduationCap,
    Hash,
    LogIn,
    Monitor,
    Printer,
    User,
    Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import studentAssignments from '@/routes/student/assignments';
import studentClassrooms from '@/routes/student/classrooms';
import studentMaterials from '@/routes/student/materials';
import studentQuizzes from '@/routes/student/quizzes';
import studentSchedule from '@/routes/student/schedule';
import type { ClassroomSummary } from '@/types/elearning';

type Props = {
    classrooms: ClassroomSummary[];
    todayDay: string;
};

type ScheduleSlot = {
    id: number;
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
        const day = classroom.day_of_week ?? '';

        if (!filter(day)) {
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

        group.slots.push({
            id: classroom.id,
            day,
            start: classroom.start_time ?? '',
            end: classroom.end_time ?? '',
            credits: classroom.credits ?? 1,
            classroom,
        });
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
            <Head title="Jadwal Mata Pelajaran | E-Learning SMK Al-Madani" />

            <div className="flex flex-1 flex-col gap-7 p-4 sm:p-6">
                {/* Page Header (Screenshot 3) */}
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
                            pada semester ini di SMK Al-Madani.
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

                {/* Section 1: Jadwal Mata Pelajaran Hari Ini (Purple Cards) */}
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

                {/* Section 2: Jadwal Mata Pelajaran Hari Lainnya (Royal-Blue Cards) */}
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
                                Daftar pembelajaran rutin mingguan untuk hari
                                selain hari ini.
                            </p>
                        </div>
                        <span className="rounded-full bg-rose-600 px-3 py-1 text-[11px] font-bold text-white">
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

    const renderSlot = (slot: ScheduleSlot) => (
        <Link
            key={slot.id}
            href={studentClassrooms.show(slot.id)}
            title={`Buka sesi ${slot.day} ${slot.start}-${slot.end}`}
            className="hover:underline"
        >
            {slot.start}-{slot.end}
        </Link>
    );

    return (
        <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
            {/* Colored Header (Purple for Today, Royal Blue for Other Days) */}
            <div
                className={`p-5 text-white ${
                    isToday
                        ? 'bg-gradient-to-r from-[#6d28d9] to-[#7c3aed]'
                        : 'bg-gradient-to-r from-[#1e3a8a] to-[#2563eb]'
                }`}
            >
                <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase">
                        {isPractice
                            ? 'Kelas Praktek'
                            : isToday
                              ? 'Kelas Gabung'
                              : 'Kelas Teori'}
                    </span>
                    {isToday ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                            <CheckCircle2 className="size-3" />
                            Hari Ini
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#1e40af]">
                            <Calendar className="size-3" />
                            {dayLabel}
                        </span>
                    )}
                </div>

                <h3 className="mt-3 text-base font-extrabold tracking-tight uppercase sm:text-lg">
                    {group.name}
                </h3>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-white/90">
                    <GraduationCap className="size-3.5" />
                    <span>Kelas: {group.classCode ?? '-'}</span>
                </div>
            </div>

            {/* Metadata Rows */}
            <div className="divide-y divide-slate-100 px-5 py-2 text-xs dark:divide-slate-800">
                <div className="flex items-start justify-between gap-3 py-2.5">
                    <span className="flex shrink-0 items-center gap-2 text-slate-500">
                        <Clock className="size-3.5 text-slate-400" />
                        {isToday ? 'Waktu:' : 'Hari & Jam:'}
                    </span>
                    {isToday ? (
                        <span className="flex flex-wrap justify-end gap-x-1.5 gap-y-1 font-bold text-emerald-600">
                            {group.slots.map((slot, index) => (
                                <span key={slot.id}>
                                    {index > 0 && (
                                        <span className="mr-1 text-slate-300">
                                            •
                                        </span>
                                    )}
                                    {renderSlot(slot)}
                                </span>
                            ))}
                        </span>
                    ) : (
                        <div className="flex flex-col items-end gap-1 font-bold text-emerald-600">
                            {days.map((day) => (
                                <div
                                    key={day}
                                    className="flex flex-wrap items-center justify-end gap-x-1.5"
                                >
                                    <span className="text-slate-500">
                                        {day},
                                    </span>
                                    {group.slots
                                        .filter((slot) => slot.day === day)
                                        .map((slot, index) => (
                                            <span key={slot.id}>
                                                {index > 0 && (
                                                    <span className="mr-1 text-slate-300">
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

                <div className="flex items-center justify-between py-2.5">
                    <span className="flex items-center gap-2 text-slate-500">
                        <User className="size-3.5 text-slate-400" />
                        Guru:
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                        {group.teacherName}
                    </span>
                </div>

                <div className="flex items-center justify-between py-2.5">
                    <span className="flex items-center gap-2 text-slate-500">
                        <Hash className="size-3.5 text-slate-400" />
                        Kode Mapel:
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                        {group.courseCode ?? group.primary.id}
                    </span>
                </div>

                <div className="flex items-center justify-between py-2.5">
                    <span className="flex items-center gap-2 text-slate-500">
                        <BookOpen className="size-3.5 text-slate-400" />
                        Jam Pelajaran:
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                        {group.totalCredits} JP
                    </span>
                </div>

                <div className="flex items-center justify-between py-2.5">
                    <span className="flex items-center gap-2 text-slate-500">
                        <Monitor className="size-3.5 text-slate-400" />
                        Ruang:
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                        {group.room ?? '-'}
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

            {/* Action Buttons (Screenshot 3) */}
            <div className="mt-auto space-y-2.5 px-5 pt-2 pb-5">
                <Link
                    href={studentClassrooms.show(group.primary.id)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#168a53] py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#137546]"
                >
                    <LogIn className="size-4" />
                    Masuk Kelas & Absen
                </Link>

                <div className="grid grid-cols-3 gap-2">
                    <Link
                        href={studentMaterials.index.url({
                            query: { classroom_id: group.primary.id },
                        })}
                        className="flex items-center justify-center gap-1 rounded-lg border border-blue-200 py-1.5 text-[11px] font-semibold text-blue-700 transition hover:bg-blue-50 dark:border-blue-900 dark:text-blue-300 dark:hover:bg-blue-950/50"
                    >
                        <BookOpen className="size-3.5" />
                        Materi
                    </Link>
                    <Link
                        href={studentQuizzes.index()}
                        className="flex items-center justify-center gap-1 rounded-lg border border-emerald-200 py-1.5 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-50 dark:border-emerald-900 dark:text-emerald-300 dark:hover:bg-emerald-950/50"
                    >
                        <FileQuestion className="size-3.5" />
                        Kuis
                    </Link>
                    <Link
                        href={studentAssignments.index()}
                        className="flex items-center justify-center gap-1 rounded-lg border border-amber-300 py-1.5 text-[11px] font-semibold text-amber-700 transition hover:bg-amber-50 dark:border-amber-900 dark:text-amber-300 dark:hover:bg-amber-950/50"
                    >
                        <FileText className="size-3.5" />
                        Tugas
                    </Link>
                </div>
            </div>
        </div>
    );
}

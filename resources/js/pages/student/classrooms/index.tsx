import { Head, Link } from '@inertiajs/react';
import {
    CalendarDays,
    CheckCircle2,
    Clock,
    GraduationCap,
    Printer,
    ScanBarcode,
} from 'lucide-react';
import { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import studentAttendance from '@/routes/student/attendance';
import studentSchedule from '@/routes/student/schedule';
import type { ClassroomSummary } from '@/types/elearning';

type Props = {
    classrooms: ClassroomSummary[];
    classCode: string | null;
    homeroomTeacher: string | null;
    todayDay: string;
};

type DailyEntry = {
    key: string;
    day: string;
    start: string;
    end: string;
    subject: string;
    teacherName: string;
    room: string;
    credits: number;
};

const ORDERED_DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

function extractSlots(classroom: ClassroomSummary): DailyEntry[] {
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
            subject: classroom.name,
            teacherName: classroom.teacher?.name ?? '-',
            room:
                classroom.room ??
                (classroom.class_code ? `R. ${classroom.class_code}` : '-'),
            credits: classroom.credits ?? 1,
        }));
}

export default function StudentClassroomsIndex({
    classrooms,
    classCode,
    homeroomTeacher,
    todayDay,
}: Props) {
    const todayDateLabel = new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(new Date());

    const scheduleByDay = useMemo(() => {
        const allEntries = classrooms.flatMap(extractSlots);
        const byDay = new Map<string, DailyEntry[]>();

        for (const day of ORDERED_DAYS) {
            byDay.set(day, []);
        }

        for (const entry of allEntries) {
            const normalizedDay =
                ORDERED_DAYS.find(
                    (d) => d.toLowerCase() === entry.day.toLowerCase(),
                ) ?? entry.day;

            const bucket = byDay.get(normalizedDay) ?? [];
            const duplicate = bucket.some(
                (item) =>
                    item.start === entry.start &&
                    item.end === entry.end &&
                    item.subject === entry.subject,
            );
            if (!duplicate) {
                bucket.push(entry);
            }
            byDay.set(normalizedDay, bucket);
        }

        return ORDERED_DAYS.filter(
            (day) => day !== 'Sabtu' || (byDay.get('Sabtu')?.length ?? 0) > 0,
        ).map((day) => ({
            day,
            isToday: day.toLowerCase() === todayDay.toLowerCase(),
            entries: (byDay.get(day) ?? []).sort((a, b) =>
                a.start.localeCompare(b.start),
            ),
        }));
    }, [classrooms, todayDay]);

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
                                Jadwal Mata Pelajaran
                                {classCode ? ` — Kelas ${classCode}` : ''}
                            </h1>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                            {homeroomTeacher
                                ? `Wali Kelas: ${homeroomTeacher} • `
                                : ''}
                            Jadwal pelajaran mingguan terpadu dari hari Senin
                            sampai Jumat.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 shadow-2xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                            <Clock className="size-3.5 text-emerald-600" />
                            {todayDateLabel}
                        </span>

                        <Button variant="outline" size="sm" asChild>
                            <Link href={studentAttendance.index()}>
                                <ScanBarcode className="mr-1.5 size-4" />
                                Barcode Absensi
                            </Link>
                        </Button>

                        <Button
                            asChild
                            size="sm"
                            className="bg-[#1e40af] text-white hover:bg-[#1e3a8a]"
                        >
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

                {totalEntries === 0 ? (
                    <Card>
                        <CardContent className="py-12 text-center text-sm text-muted-foreground">
                            Belum ada jadwal mata pelajaran yang terdaftar untuk
                            kelas Anda.
                        </CardContent>
                    </Card>
                ) : (
                    <Card className="overflow-hidden">
                        <CardHeader className="border-b bg-slate-50/70 py-4 dark:bg-slate-900/60">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <GraduationCap className="size-4 text-[#1e40af]" />
                                    Jadwal Mingguan Terpadu
                                    {classCode ? ` (${classCode})` : ''}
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
                                            <th className="px-4 py-3">
                                                Guru Pengampu
                                            </th>
                                            <th className="w-32 px-4 py-3">
                                                Ruang
                                            </th>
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
                                                    colSpan={4}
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
                                                        colSpan={4}
                                                        className="px-4 py-3 text-xs text-muted-foreground italic"
                                                    >
                                                        Tidak ada jadwal
                                                        tercatat pada hari{' '}
                                                        {group.day}.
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
                                                            {entry.subject}
                                                        </td>
                                                        <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                                                            {entry.teacherName}
                                                        </td>
                                                        <td className="px-4 py-3 text-xs font-medium whitespace-nowrap text-slate-500 dark:text-slate-400">
                                                            {entry.room}
                                                        </td>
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

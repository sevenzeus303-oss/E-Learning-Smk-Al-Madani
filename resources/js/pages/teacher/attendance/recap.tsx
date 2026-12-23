import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, FileSpreadsheet } from 'lucide-react';
import { Fragment } from 'react';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { dashboard } from '@/routes';
import teacherAttendance from '@/routes/teacher/attendance';
import type { ClassGroupItem } from '@/types/elearning';

type RecapMonth = {
    number: number;
    label: string;
};

type RecapCount = {
    sick: number;
    excused: number;
    absent: number;
};

type RecapRow = {
    student: {
        id: number;
        name: string;
        identity_number?: string | null;
    };
    class_code: string;
    months: Record<number, RecapCount>;
    totals: RecapCount;
};

type Props = {
    classGroups: ClassGroupItem[];
    selectedClassCode: string | null;
    canViewAllClasses: boolean;
    semester: 'ganjil' | 'genap';
    year: number;
    years: number[];
    months: RecapMonth[];
    rows: RecapRow[];
};

export default function TeacherAttendanceRecap({
    classGroups,
    selectedClassCode,
    canViewAllClasses,
    semester,
    year,
    years,
    months,
    rows,
}: Props) {
    const updateFilter = (
        key: 'class_code' | 'semester' | 'year',
        value: string,
    ) => {
        router.get(
            teacherAttendance.recap.url(),
            {
                class_code:
                    key === 'class_code'
                        ? value
                        : (selectedClassCode ?? undefined),
                semester: key === 'semester' ? value : semester,
                year: key === 'year' ? value : String(year),
            },
            { preserveScroll: true },
        );
    };

    const exportUrl = teacherAttendance.recapExport.url({
        query: {
            ...(selectedClassCode ? { class_code: selectedClassCode } : {}),
            semester,
            year,
        },
    });

    const classCode =
        selectedClassCode === 'all'
            ? 'Semua Kelas (10-12)'
            : (selectedClassCode ?? '-');
    const totals = rows.reduce(
        (accumulator, row) => ({
            sick: accumulator.sick + row.totals.sick,
            excused: accumulator.excused + row.totals.excused,
            absent: accumulator.absent + row.totals.absent,
        }),
        { sick: 0, excused: 0, absent: 0 },
    );

    return (
        <>
            <Head title="Rekap Absensi Semester | SMKS Al-Madani" />
            <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <Link
                            href={teacherAttendance.index()}
                            className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1e40af] hover:underline"
                        >
                            <ArrowLeft className="size-3.5" />
                            Kembali ke Absensi
                        </Link>
                        <h1 className="text-xl font-extrabold tracking-tight text-slate-800 sm:text-2xl dark:text-white">
                            Rekap Absensi Semester
                        </h1>
                        <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                            Rekap Sakit (S), Izin (I), dan Alpha (A) per bulan
                            selama satu semester, siap diunduh dalam format
                            Excel.
                        </p>
                    </div>

                    <Button
                        asChild
                        className="bg-[#168a53] text-white hover:bg-[#137546]"
                    >
                        <a href={exportUrl}>
                            <FileSpreadsheet className="mr-2 size-4" />
                            Unduh Excel
                        </a>
                    </Button>
                </div>

                <Card>
                    <CardContent className="grid gap-4 pt-6 sm:grid-cols-3">
                        <div className="grid gap-1.5">
                            <Label>Kelas</Label>
                            <Select
                                value={selectedClassCode ?? ''}
                                onValueChange={(value) =>
                                    updateFilter('class_code', value)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih kelas" />
                                </SelectTrigger>
                                <SelectContent>
                                    {canViewAllClasses && (
                                        <SelectItem value="all">
                                            Semua Kelas (10-12)
                                        </SelectItem>
                                    )}
                                    {classGroups.map((group) => (
                                        <SelectItem
                                            key={group.class_code}
                                            value={group.class_code}
                                        >
                                            {group.class_code} (
                                            {group.students_count} siswa)
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-1.5">
                            <Label>Semester</Label>
                            <Select
                                value={semester}
                                onValueChange={(value) =>
                                    updateFilter('semester', value)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ganjil">
                                        Ganjil (Juli - Desember)
                                    </SelectItem>
                                    <SelectItem value="genap">
                                        Genap (Januari - Juni)
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-1.5">
                            <Label>Tahun</Label>
                            <Select
                                value={String(year)}
                                onValueChange={(value) =>
                                    updateFilter('year', value)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {years.map((option) => (
                                        <SelectItem
                                            key={option}
                                            value={String(option)}
                                        >
                                            {option}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>
                            {selectedClassCode === 'all'
                                ? 'Semua Kelas (10-12)'
                                : `Kelas ${classCode}`}{' '}
                            • Semester{' '}
                            {semester === 'ganjil' ? 'Ganjil' : 'Genap'} {year}
                        </CardTitle>
                        <CardDescription>
                            {rows.length} siswa • S = Sakit, I = Izin, A = Alpha
                            <span className="ml-2 inline-flex items-center gap-1.5">
                                <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
                                    <span className="size-1.5 rounded-full bg-amber-500" />
                                    Alpha ≥ 3
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full border border-rose-300 bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-800 dark:border-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                                    <span className="size-1.5 rounded-full bg-rose-500" />
                                    Alpha ≥ 5 (tindak lanjut BK)
                                </span>
                            </span>
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {rows.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                                Belum ada siswa di kelas ini.
                            </p>
                        ) : (
                            <>
                                <div className="grid gap-3 sm:grid-cols-3">
                                    <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 dark:border-sky-900 dark:bg-sky-950/40">
                                        <div className="text-[11px] font-semibold tracking-wider text-sky-700 uppercase dark:text-sky-300">
                                            Total Sakit
                                        </div>
                                        <div className="text-xl font-extrabold text-sky-800 dark:text-sky-200">
                                            {totals.sick}
                                        </div>
                                    </div>
                                    <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-900 dark:bg-amber-950/40">
                                        <div className="text-[11px] font-semibold tracking-wider text-amber-700 uppercase dark:text-amber-300">
                                            Total Izin
                                        </div>
                                        <div className="text-xl font-extrabold text-amber-800 dark:text-amber-200">
                                            {totals.excused}
                                        </div>
                                    </div>
                                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 dark:border-rose-900 dark:bg-rose-950/40">
                                        <div className="text-[11px] font-semibold tracking-wider text-rose-700 uppercase dark:text-rose-300">
                                            Total Alpha
                                        </div>
                                        <div className="text-xl font-extrabold text-rose-800 dark:text-rose-200">
                                            {totals.absent}
                                        </div>
                                    </div>
                                </div>

                                <div className="overflow-x-auto rounded-xl border">
                                    <table className="w-full min-w-[1000px] border-collapse text-xs">
                                        <thead>
                                            <tr className="bg-slate-100 dark:bg-slate-800">
                                                <th
                                                    rowSpan={2}
                                                    className="border px-2 py-2 text-center"
                                                >
                                                    NO
                                                </th>
                                                <th
                                                    rowSpan={2}
                                                    className="border px-2 py-2 text-left"
                                                >
                                                    NAMA LENGKAP
                                                </th>
                                                <th
                                                    rowSpan={2}
                                                    className="border px-2 py-2 text-center"
                                                >
                                                    Kelas
                                                </th>
                                                {months.map((month) => (
                                                    <th
                                                        key={month.number}
                                                        colSpan={3}
                                                        className="border px-2 py-2 text-center"
                                                    >
                                                        {month.label}
                                                    </th>
                                                ))}
                                                <th
                                                    colSpan={3}
                                                    className="border px-2 py-2 text-center"
                                                >
                                                    JUMLAH
                                                </th>
                                            </tr>
                                            <tr className="bg-slate-50 dark:bg-slate-800/60">
                                                {months.map((month) => (
                                                    <Fragment
                                                        key={month.number}
                                                    >
                                                        <th className="border px-1 py-1">
                                                            S
                                                        </th>
                                                        <th className="border px-1 py-1">
                                                            I
                                                        </th>
                                                        <th className="border px-1 py-1">
                                                            A
                                                        </th>
                                                    </Fragment>
                                                ))}
                                                <th className="border px-1 py-1">
                                                    S
                                                </th>
                                                <th className="border px-1 py-1">
                                                    I
                                                </th>
                                                <th className="border px-1 py-1">
                                                    A
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {rows.map((row, index) => (
                                                <tr
                                                    key={row.student.id}
                                                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                                                >
                                                    <td className="border px-2 py-1.5 text-center">
                                                        {index + 1}
                                                    </td>
                                                    <td className="border px-2 py-1.5">
                                                        {row.student.name}
                                                    </td>
                                                    <td className="border px-2 py-1.5 text-center">
                                                        {row.class_code}
                                                    </td>
                                                    {months.map((month) => {
                                                        const data = row.months[
                                                            month.number
                                                        ] ?? {
                                                            sick: 0,
                                                            excused: 0,
                                                            absent: 0,
                                                        };

                                                        return (
                                                            <Fragment
                                                                key={
                                                                    month.number
                                                                }
                                                            >
                                                                <td className="border px-1 py-1.5 text-center">
                                                                    {data.sick ||
                                                                        ''}
                                                                </td>
                                                                <td className="border px-1 py-1.5 text-center">
                                                                    {data.excused ||
                                                                        ''}
                                                                </td>
                                                                <td className="border px-1 py-1.5 text-center">
                                                                    {data.absent ||
                                                                        ''}
                                                                </td>
                                                            </Fragment>
                                                        );
                                                    })}
                                                    <td className="border px-1 py-1.5 text-center font-semibold">
                                                        {row.totals.sick}
                                                    </td>
                                                    <td className="border px-1 py-1.5 text-center font-semibold">
                                                        {row.totals.excused}
                                                    </td>
                                                    <td
                                                        className={`border px-1 py-1.5 text-center font-semibold ${
                                                            row.totals.absent >=
                                                            5
                                                                ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200'
                                                                : row.totals
                                                                        .absent >=
                                                                    3
                                                                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200'
                                                                  : ''
                                                        }`}
                                                    >
                                                        {row.totals.absent >=
                                                        5 ? (
                                                            <span
                                                                className="inline-flex min-w-6 items-center justify-center rounded-full border border-rose-300 bg-rose-200 px-1.5 py-0.5 text-[11px] font-bold text-rose-800 dark:border-rose-700 dark:bg-rose-900 dark:text-rose-200"
                                                                title="Alpha ≥ 5 — perlu tindak lanjut BK"
                                                            >
                                                                {
                                                                    row.totals
                                                                        .absent
                                                                }
                                                            </span>
                                                        ) : row.totals.absent >=
                                                          3 ? (
                                                            <span
                                                                className="inline-flex min-w-6 items-center justify-center rounded-full border border-amber-300 bg-amber-200 px-1.5 py-0.5 text-[11px] font-bold text-amber-800 dark:border-amber-700 dark:bg-amber-900 dark:text-amber-200"
                                                                title="Alpha ≥ 3 — perhatian wali kelas"
                                                            >
                                                                {
                                                                    row.totals
                                                                        .absent
                                                                }
                                                            </span>
                                                        ) : (
                                                            row.totals.absent
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

TeacherAttendanceRecap.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Absensi Siswa', href: teacherAttendance.index() },
        { title: 'Rekap Semester', href: teacherAttendance.recap() },
    ],
};

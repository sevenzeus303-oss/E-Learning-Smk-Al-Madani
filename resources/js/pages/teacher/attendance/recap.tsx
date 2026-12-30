import { Head, Link, router } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowLeft,
    FileSpreadsheet,
    RotateCcw,
    Search,
} from 'lucide-react';
import { Fragment, useMemo, useState } from 'react';
import { PaginationBar } from '@/components/pagination-bar';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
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

type BkWarningFilter = 'all' | 'warning' | 'critical';

const PAGE_SIZE = 20;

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
    const [searchQuery, setSearchQuery] = useState('');
    const [bkFilter, setBkFilter] = useState<BkWarningFilter>('all');
    const [currentPage, setCurrentPage] = useState(1);

    const handleSearchChange = (value: string) => {
        setSearchQuery(value);
        setCurrentPage(1);
    };

    const handleBkFilterChange = (value: BkWarningFilter) => {
        setBkFilter(value);
        setCurrentPage(1);
    };

    const resetLocalFilters = () => {
        setSearchQuery('');
        setBkFilter('all');
        setCurrentPage(1);
    };

    const hasLocalFilter = searchQuery.trim() !== '' || bkFilter !== 'all';

    const updateFilter = (
        key: 'class_code' | 'semester' | 'year',
        value: string,
    ) => {
        setCurrentPage(1);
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

    const totals = useMemo(
        () =>
            rows.reduce(
                (accumulator, row) => ({
                    sick: accumulator.sick + row.totals.sick,
                    excused: accumulator.excused + row.totals.excused,
                    absent: accumulator.absent + row.totals.absent,
                }),
                { sick: 0, excused: 0, absent: 0 },
            ),
        [rows],
    );

    const warningCount = useMemo(
        () => rows.filter((row) => row.totals.absent >= 3).length,
        [rows],
    );
    const criticalCount = useMemo(
        () => rows.filter((row) => row.totals.absent >= 5).length,
        [rows],
    );

    const filteredRows = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();

        return rows.filter((row) => {
            if (bkFilter === 'warning' && row.totals.absent < 3) {
                return false;
            }
            if (bkFilter === 'critical' && row.totals.absent < 5) {
                return false;
            }

            if (q !== '') {
                const name = row.student.name.toLowerCase();
                const nis = (row.student.identity_number ?? '').toLowerCase();
                const cls = row.class_code.toLowerCase();

                if (!name.includes(q) && !nis.includes(q) && !cls.includes(q)) {
                    return false;
                }
            }

            return true;
        });
    }, [rows, searchQuery, bkFilter]);

    const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
    const safePage = Math.min(currentPage, totalPages);
    const pageOffset = (safePage - 1) * PAGE_SIZE;
    const paginatedRows = filteredRows.slice(
        pageOffset,
        pageOffset + PAGE_SIZE,
    );

    return (
        <>
            <Head title="Rekap Absensi Semester | Portal Absensi SMKS Al-Madani" />
            <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <Link
                            href={teacherAttendance.index()}
                            className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1e40af] hover:underline dark:text-blue-400"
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
                        <CardDescription className="flex flex-wrap items-center gap-y-1.5">
                            <span>
                                {rows.length} siswa • S = Sakit, I = Izin, A =
                                Alpha
                            </span>
                            <span className="ml-2 inline-flex flex-wrap items-center gap-1.5">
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

                                {/* Search Bar & Quick BK Warning Filters */}
                                <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between dark:border-slate-700 dark:bg-slate-900/60">
                                    <div className="relative min-w-60 flex-1 sm:max-w-sm">
                                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                                        <Input
                                            value={searchQuery}
                                            onChange={(e) =>
                                                handleSearchChange(
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Cari nama siswa atau NIS..."
                                            className="bg-white pl-9 dark:bg-slate-800"
                                            autoComplete="off"
                                        />
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleBkFilterChange('all')
                                            }
                                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                                                bkFilter === 'all'
                                                    ? 'border-[#1e40af] bg-[#1e40af] text-white'
                                                    : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                                            }`}
                                        >
                                            Semua Siswa
                                            <span
                                                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                                                    bkFilter === 'all'
                                                        ? 'bg-white/20 text-white'
                                                        : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                                                }`}
                                            >
                                                {rows.length}
                                            </span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleBkFilterChange('warning')
                                            }
                                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                                                bkFilter === 'warning'
                                                    ? 'border-amber-600 bg-amber-500 text-white'
                                                    : 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200'
                                            }`}
                                        >
                                            <AlertTriangle className="size-3.5" />
                                            Peringatan BK (Alpha ≥ 3)
                                            <span
                                                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                                                    bkFilter === 'warning'
                                                        ? 'bg-white/25 text-white'
                                                        : 'bg-amber-200/80 text-amber-950 dark:bg-amber-900 dark:text-amber-200'
                                                }`}
                                            >
                                                {warningCount}
                                            </span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleBkFilterChange('critical')
                                            }
                                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                                                bkFilter === 'critical'
                                                    ? 'border-rose-600 bg-rose-600 text-white'
                                                    : 'border-rose-300 bg-rose-50 text-rose-900 hover:bg-rose-100 dark:border-rose-700 dark:bg-rose-950/50 dark:text-rose-200'
                                            }`}
                                        >
                                            <AlertTriangle className="size-3.5" />
                                            Kritis (Alpha ≥ 5)
                                            <span
                                                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                                                    bkFilter === 'critical'
                                                        ? 'bg-white/25 text-white'
                                                        : 'bg-rose-200/80 text-rose-950 dark:bg-rose-900 dark:text-rose-200'
                                                }`}
                                            >
                                                {criticalCount}
                                            </span>
                                        </button>

                                        {hasLocalFilter && (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={resetLocalFilters}
                                                className="h-8 text-xs"
                                            >
                                                <RotateCcw className="mr-1 size-3.5" />
                                                Reset
                                            </Button>
                                        )}
                                    </div>
                                </div>

                                {paginatedRows.length === 0 ? (
                                    <div className="rounded-xl border border-dashed border-slate-300 py-10 text-center text-sm text-muted-foreground dark:border-slate-700">
                                        Tidak ada siswa yang cocok dengan
                                        pencarian atau filter peringatan BK.
                                    </div>
                                ) : (
                                    <>
                                        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                                            <table className="w-full min-w-[1120px] border-separate border-spacing-0 text-xs">
                                                <thead>
                                                    <tr>
                                                        <th
                                                            rowSpan={2}
                                                            className="sticky left-0 z-30 w-12 max-w-12 min-w-12 border-r border-b border-slate-200 bg-slate-100 px-2 py-2.5 text-center font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                                                        >
                                                            NO
                                                        </th>
                                                        <th
                                                            rowSpan={2}
                                                            className="sticky left-12 z-30 w-52 max-w-52 min-w-52 border-r border-b border-slate-200 bg-slate-100 px-3 py-2.5 text-left font-bold text-slate-800 sm:w-64 sm:max-w-64 sm:min-w-64 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                                                        >
                                                            NAMA LENGKAP
                                                        </th>
                                                        <th
                                                            rowSpan={2}
                                                            className="sticky left-64 z-30 w-20 max-w-20 min-w-20 border-r-2 border-b border-slate-200 border-r-slate-300 bg-slate-100 px-2 py-2.5 text-center font-bold text-slate-800 shadow-[3px_0_6px_-2px_rgba(15,23,42,0.12)] sm:left-76 dark:border-slate-700 dark:border-r-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:shadow-[3px_0_8px_-2px_rgba(0,0,0,0.5)]"
                                                        >
                                                            Kelas
                                                        </th>
                                                        {months.map((month) => (
                                                            <th
                                                                key={
                                                                    month.number
                                                                }
                                                                colSpan={3}
                                                                className="border-r border-b border-slate-200 bg-slate-100 px-2 py-2 text-center font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                                                            >
                                                                {month.label}
                                                            </th>
                                                        ))}
                                                        <th
                                                            colSpan={3}
                                                            className="border-b border-slate-200 bg-slate-100 px-2 py-2 text-center font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                                                        >
                                                            JUMLAH
                                                        </th>
                                                    </tr>
                                                    <tr>
                                                        {months.map((month) => (
                                                            <Fragment
                                                                key={
                                                                    month.number
                                                                }
                                                            >
                                                                <th className="min-w-8 border-r border-b border-slate-200 bg-slate-50 px-1 py-1.5 text-center font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-300">
                                                                    S
                                                                </th>
                                                                <th className="min-w-8 border-r border-b border-slate-200 bg-slate-50 px-1 py-1.5 text-center font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-300">
                                                                    I
                                                                </th>
                                                                <th className="min-w-8 border-r border-b border-slate-200 bg-slate-50 px-1 py-1.5 text-center font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-300">
                                                                    A
                                                                </th>
                                                            </Fragment>
                                                        ))}
                                                        <th className="min-w-9 border-r border-b border-slate-200 bg-slate-50 px-1 py-1.5 text-center font-bold text-sky-700 dark:border-slate-700 dark:bg-slate-900/90 dark:text-sky-300">
                                                            S
                                                        </th>
                                                        <th className="min-w-9 border-r border-b border-slate-200 bg-slate-50 px-1 py-1.5 text-center font-bold text-amber-700 dark:border-slate-700 dark:bg-slate-900/90 dark:text-amber-300">
                                                            I
                                                        </th>
                                                        <th className="min-w-9 border-b border-slate-200 bg-slate-50 px-1 py-1.5 text-center font-bold text-rose-700 dark:border-slate-700 dark:bg-slate-900/90 dark:text-rose-300">
                                                            A
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {paginatedRows.map(
                                                        (row, index) => (
                                                            <tr
                                                                key={
                                                                    row.student
                                                                        .id
                                                                }
                                                                className="group hover:bg-slate-50 dark:hover:bg-slate-700/50"
                                                            >
                                                                <td className="sticky left-0 z-20 w-12 max-w-12 min-w-12 border-r border-b border-slate-200 bg-white px-2 py-2 text-center font-medium text-slate-600 group-hover:bg-slate-50 dark:border-slate-700 dark:bg-[#1e293b] dark:text-slate-300 dark:group-hover:bg-slate-700">
                                                                    {pageOffset +
                                                                        index +
                                                                        1}
                                                                </td>
                                                                <td className="sticky left-12 z-20 w-52 max-w-52 min-w-52 border-r border-b border-slate-200 bg-white px-3 py-2 group-hover:bg-slate-50 sm:w-64 sm:max-w-64 sm:min-w-64 dark:border-slate-700 dark:bg-[#1e293b] dark:group-hover:bg-slate-700">
                                                                    <div
                                                                        className="truncate font-semibold text-slate-800 dark:text-slate-100"
                                                                        title={
                                                                            row
                                                                                .student
                                                                                .name
                                                                        }
                                                                    >
                                                                        {
                                                                            row
                                                                                .student
                                                                                .name
                                                                        }
                                                                    </div>
                                                                    {row.student
                                                                        .identity_number && (
                                                                        <div className="font-mono text-[10px] text-slate-400 dark:text-slate-400">
                                                                            NIS:{' '}
                                                                            {
                                                                                row
                                                                                    .student
                                                                                    .identity_number
                                                                            }
                                                                        </div>
                                                                    )}
                                                                </td>
                                                                <td className="sticky left-64 z-20 w-20 max-w-20 min-w-20 border-r-2 border-b border-slate-200 border-r-slate-300 bg-white px-2 py-2 text-center font-semibold text-slate-700 shadow-[3px_0_6px_-2px_rgba(15,23,42,0.12)] group-hover:bg-slate-50 sm:left-76 dark:border-slate-700 dark:border-r-slate-600 dark:bg-[#1e293b] dark:text-slate-200 dark:shadow-[3px_0_8px_-2px_rgba(0,0,0,0.5)] dark:group-hover:bg-slate-700">
                                                                    {
                                                                        row.class_code
                                                                    }
                                                                </td>
                                                                {months.map(
                                                                    (month) => {
                                                                        const data =
                                                                            row
                                                                                .months[
                                                                                month
                                                                                    .number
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
                                                                                <td className="border-r border-b border-slate-200 px-1 py-2 text-center dark:border-slate-700">
                                                                                    {data.sick ||
                                                                                        ''}
                                                                                </td>
                                                                                <td className="border-r border-b border-slate-200 px-1 py-2 text-center dark:border-slate-700">
                                                                                    {data.excused ||
                                                                                        ''}
                                                                                </td>
                                                                                <td className="border-r border-b border-slate-200 px-1 py-2 text-center dark:border-slate-700">
                                                                                    {data.absent ||
                                                                                        ''}
                                                                                </td>
                                                                            </Fragment>
                                                                        );
                                                                    },
                                                                )}
                                                                <td className="border-r border-b border-slate-200 px-1 py-2 text-center font-semibold dark:border-slate-700">
                                                                    {
                                                                        row
                                                                            .totals
                                                                            .sick
                                                                    }
                                                                </td>
                                                                <td className="border-r border-b border-slate-200 px-1 py-2 text-center font-semibold dark:border-slate-700">
                                                                    {
                                                                        row
                                                                            .totals
                                                                            .excused
                                                                    }
                                                                </td>
                                                                <td
                                                                    className={`border-b border-slate-200 px-1 py-2 text-center font-semibold dark:border-slate-700 ${
                                                                        row
                                                                            .totals
                                                                            .absent >=
                                                                        5
                                                                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200'
                                                                            : row
                                                                                    .totals
                                                                                    .absent >=
                                                                                3
                                                                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200'
                                                                              : ''
                                                                    }`}
                                                                >
                                                                    {row.totals
                                                                        .absent >=
                                                                    5 ? (
                                                                        <span
                                                                            className="inline-flex min-w-6 items-center justify-center rounded-full border border-rose-300 bg-rose-200 px-1.5 py-0.5 text-[11px] font-bold text-rose-800 dark:border-rose-700 dark:bg-rose-900 dark:text-rose-200"
                                                                            title="Alpha ≥ 5 — perlu tindak lanjut BK"
                                                                        >
                                                                            {
                                                                                row
                                                                                    .totals
                                                                                    .absent
                                                                            }
                                                                        </span>
                                                                    ) : row
                                                                          .totals
                                                                          .absent >=
                                                                      3 ? (
                                                                        <span
                                                                            className="inline-flex min-w-6 items-center justify-center rounded-full border border-amber-300 bg-amber-200 px-1.5 py-0.5 text-[11px] font-bold text-amber-800 dark:border-amber-700 dark:bg-amber-900 dark:text-amber-200"
                                                                            title="Alpha ≥ 3 — perhatian wali kelas"
                                                                        >
                                                                            {
                                                                                row
                                                                                    .totals
                                                                                    .absent
                                                                            }
                                                                        </span>
                                                                    ) : (
                                                                        row
                                                                            .totals
                                                                            .absent
                                                                    )}
                                                                </td>
                                                            </tr>
                                                        ),
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>

                                        <PaginationBar
                                            currentPage={safePage}
                                            totalItems={filteredRows.length}
                                            pageSize={PAGE_SIZE}
                                            itemLabel="siswa"
                                            onPageChange={setCurrentPage}
                                        />
                                    </>
                                )}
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

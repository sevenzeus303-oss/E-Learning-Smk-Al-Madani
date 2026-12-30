import { Head, Link, useForm } from '@inertiajs/react';
import {
    ClipboardCheck,
    FileSpreadsheet,
    Plus,
    RotateCcw,
    ScanBarcode,
    Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import InputError from '@/components/input-error';
import { PaginationBar } from '@/components/pagination-bar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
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
import { dashboard } from '@/routes';
import teacherAttendance from '@/routes/teacher/attendance';
import { formatDateOnly } from '@/types/elearning';
import type { AttendanceSessionItem, ClassGroupItem } from '@/types/elearning';

type Props = {
    sessions: AttendanceSessionItem[];
    classGroups: ClassGroupItem[];
    canRecap: boolean;
};

type SessionStatusFilter = 'all' | 'open' | 'closed';

const PAGE_SIZE = 10;

export default function TeacherAttendanceIndex({
    sessions,
    classGroups,
    canRecap,
}: Props) {
    const [open, setOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedClassCode, setSelectedClassCode] = useState('all');
    const [statusFilter, setStatusFilter] =
        useState<SessionStatusFilter>('all');
    const [currentPage, setCurrentPage] = useState(1);

    const today = new Date().toISOString().slice(0, 10);

    const { data, setData, post, processing, errors, reset } = useForm({
        class_code: classGroups[0]?.class_code ?? '',
        title: '',
        session_date: today,
        opens_at: '',
        closes_at: '',
        is_open: true,
        notes: '',
    });

    const handleSearchChange = (value: string) => {
        setSearchQuery(value);
        setCurrentPage(1);
    };

    const handleClassFilterChange = (value: string) => {
        setSelectedClassCode(value);
        setCurrentPage(1);
    };

    const handleStatusFilterChange = (value: string) => {
        setStatusFilter(value as SessionStatusFilter);
        setCurrentPage(1);
    };

    const resetFilters = () => {
        setSearchQuery('');
        setSelectedClassCode('all');
        setStatusFilter('all');
        setCurrentPage(1);
    };

    const hasActiveFilter =
        searchQuery.trim() !== '' ||
        selectedClassCode !== 'all' ||
        statusFilter !== 'all';

    const availableClasses = useMemo(() => {
        const codes = new Set<string>(
            classGroups.map((group) => group.class_code),
        );
        for (const session of sessions) {
            if (session.class_code) {
                codes.add(session.class_code);
            }
        }

        return Array.from(codes).sort();
    }, [classGroups, sessions]);

    const filteredSessions = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();

        return sessions.filter((session) => {
            if (
                selectedClassCode !== 'all' &&
                (session.class_code ?? '') !== selectedClassCode
            ) {
                return false;
            }

            if (statusFilter === 'open' && !session.is_open) {
                return false;
            }

            if (statusFilter === 'closed' && session.is_open) {
                return false;
            }

            if (q !== '') {
                const haystack = [
                    session.title,
                    session.class_code ?? '',
                    session.teacher?.name ?? '',
                    session.notes ?? '',
                    formatDateOnly(session.session_date),
                ]
                    .join(' ')
                    .toLowerCase();

                if (!haystack.includes(q)) {
                    return false;
                }
            }

            return true;
        });
    }, [sessions, searchQuery, selectedClassCode, statusFilter]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredSessions.length / PAGE_SIZE),
    );
    const safePage = Math.min(currentPage, totalPages);
    const paginatedSessions = filteredSessions.slice(
        (safePage - 1) * PAGE_SIZE,
        safePage * PAGE_SIZE,
    );

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(teacherAttendance.store.url(), {
            onSuccess: () => {
                reset('title', 'opens_at', 'closes_at', 'notes');
                setOpen(false);
            },
        });
    };

    return (
        <>
            <Head title="Absensi Siswa (Guru) | Portal Absensi SMKS Al-Madani" />
            <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Absensi Siswa
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Buat sesi absensi harian kelas lalu scan barcode NIS
                            siswa menggunakan kamera. Satu kelas cukup diabsen
                            sekali per hari.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {canRecap && (
                            <Button variant="outline" asChild>
                                <Link href={teacherAttendance.recap()}>
                                    <FileSpreadsheet className="mr-2 size-4" />
                                    Rekap Semester
                                </Link>
                            </Button>
                        )}

                        <Dialog open={open} onOpenChange={setOpen}>
                            <DialogTrigger asChild>
                                <Button disabled={classGroups.length === 0}>
                                    <Plus className="mr-2 size-4" />
                                    Buat Sesi Absensi
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <form onSubmit={handleSubmit}>
                                    <DialogHeader>
                                        <DialogTitle>
                                            Buat Sesi Absensi Baru
                                        </DialogTitle>
                                        <DialogDescription>
                                            Pilih kelas dan tentukan judul
                                            pertemuan untuk membuka absensi.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <div className="grid gap-4 py-4">
                                        <div className="grid gap-2">
                                            <Label>Kelas</Label>
                                            <Select
                                                value={data.class_code}
                                                onValueChange={(value) =>
                                                    setData('class_code', value)
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Pilih kelas" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {classGroups.map(
                                                        (group) => (
                                                            <SelectItem
                                                                key={
                                                                    group.class_code
                                                                }
                                                                value={
                                                                    group.class_code
                                                                }
                                                            >
                                                                {
                                                                    group.class_code
                                                                }{' '}
                                                                (
                                                                {
                                                                    group.students_count
                                                                }{' '}
                                                                siswa)
                                                            </SelectItem>
                                                        ),
                                                    )}
                                                </SelectContent>
                                            </Select>
                                            <InputError
                                                message={errors.class_code}
                                            />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="title">
                                                Judul Sesi / Pertemuan
                                            </Label>
                                            <Input
                                                id="title"
                                                required
                                                value={data.title}
                                                onChange={(e) =>
                                                    setData(
                                                        'title',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Contoh: Absensi Harian Kelas 10-RPL"
                                            />
                                            <InputError
                                                message={errors.title}
                                            />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="session_date">
                                                Tanggal
                                            </Label>
                                            <Input
                                                id="session_date"
                                                type="date"
                                                required
                                                value={data.session_date}
                                                onChange={(e) =>
                                                    setData(
                                                        'session_date',
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                            <InputError
                                                message={errors.session_date}
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="grid gap-2">
                                                <Label htmlFor="opens_at">
                                                    Jam Buka (Opsional)
                                                </Label>
                                                <Input
                                                    id="opens_at"
                                                    type="datetime-local"
                                                    value={data.opens_at}
                                                    onChange={(e) =>
                                                        setData(
                                                            'opens_at',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                                <InputError
                                                    message={errors.opens_at}
                                                />
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="closes_at">
                                                    Jam Tutup (Opsional)
                                                </Label>
                                                <Input
                                                    id="closes_at"
                                                    type="datetime-local"
                                                    value={data.closes_at}
                                                    onChange={(e) =>
                                                        setData(
                                                            'closes_at',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                                <InputError
                                                    message={errors.closes_at}
                                                />
                                            </div>
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="notes">
                                                Catatan (Opsional)
                                            </Label>
                                            <Input
                                                id="notes"
                                                value={data.notes}
                                                onChange={(e) =>
                                                    setData(
                                                        'notes',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Keterangan tambahan"
                                            />
                                        </div>
                                    </div>
                                    <DialogFooter>
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                        >
                                            {processing && <Spinner />}
                                            Simpan Sesi
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>

                {classGroups.length === 0 ? (
                    <Card>
                        <CardContent className="py-10 text-center text-sm text-muted-foreground">
                            Buat kelas terlebih dahulu di menu Kelas Saya
                            sebelum membuat sesi absensi.
                        </CardContent>
                    </Card>
                ) : sessions.length === 0 ? (
                    <Card>
                        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                            <ClipboardCheck className="size-10 text-muted-foreground" />
                            <h2 className="mt-4 text-lg font-semibold">
                                Belum Ada Sesi Absensi
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Klik tombol Buat Sesi Absensi untuk mulai
                                mencatat kehadiran siswa.
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    <>
                        {/* Search Bar, Class Filter & Status Filter */}
                        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
                            <div className="relative min-w-60 flex-1">
                                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                                <Input
                                    value={searchQuery}
                                    onChange={(e) =>
                                        handleSearchChange(e.target.value)
                                    }
                                    placeholder="Cari judul sesi, kelas, atau nama guru..."
                                    className="pl-9"
                                    autoComplete="off"
                                />
                            </div>

                            <Select
                                value={selectedClassCode}
                                onValueChange={handleClassFilterChange}
                            >
                                <SelectTrigger className="w-full sm:w-44">
                                    <SelectValue placeholder="Semua Kelas" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua Kelas
                                    </SelectItem>
                                    {availableClasses.map((code) => (
                                        <SelectItem key={code} value={code}>
                                            Kelas {code}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select
                                value={statusFilter}
                                onValueChange={handleStatusFilterChange}
                            >
                                <SelectTrigger className="w-full sm:w-40">
                                    <SelectValue placeholder="Semua Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua Status
                                    </SelectItem>
                                    <SelectItem value="open">Dibuka</SelectItem>
                                    <SelectItem value="closed">
                                        Ditutup
                                    </SelectItem>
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
                                    Reset
                                </Button>
                            )}
                        </div>

                        {paginatedSessions.length === 0 ? (
                            <Card>
                                <CardContent className="py-10 text-center text-sm text-muted-foreground">
                                    Tidak ada sesi absensi yang cocok dengan
                                    pencarian atau filter yang dipilih.
                                </CardContent>
                            </Card>
                        ) : (
                            <>
                                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                    {paginatedSessions.map((session) => (
                                        <Card key={session.id}>
                                            <CardHeader>
                                                <div className="flex items-start justify-between gap-2">
                                                    <CardTitle className="text-base">
                                                        {session.title}
                                                    </CardTitle>
                                                    <Badge
                                                        variant={
                                                            session.is_open
                                                                ? 'default'
                                                                : 'secondary'
                                                        }
                                                    >
                                                        {session.is_open
                                                            ? 'Dibuka'
                                                            : 'Ditutup'}
                                                    </Badge>
                                                </div>
                                                <CardDescription>
                                                    Kelas{' '}
                                                    {session.class_code ?? '-'}{' '}
                                                    •{' '}
                                                    {formatDateOnly(
                                                        session.session_date,
                                                    )}
                                                </CardDescription>
                                            </CardHeader>
                                            <CardContent className="space-y-3">
                                                {session.teacher?.name && (
                                                    <div className="text-[11px] text-muted-foreground">
                                                        Diabsen oleh:{' '}
                                                        <strong>
                                                            {
                                                                session.teacher
                                                                    .name
                                                            }
                                                        </strong>
                                                    </div>
                                                )}
                                                <div className="text-xs text-muted-foreground">
                                                    Kehadiran tercatat:{' '}
                                                    <strong>
                                                        {session.records_count ??
                                                            0}
                                                    </strong>{' '}
                                                    /{' '}
                                                    {classGroups.find(
                                                        (group) =>
                                                            group.class_code ===
                                                            session.class_code,
                                                    )?.students_count ?? 0}{' '}
                                                    siswa
                                                </div>
                                                <Button
                                                    className="w-full bg-[#1e40af] text-white hover:bg-[#1e3a8a]"
                                                    asChild
                                                >
                                                    <Link
                                                        href={teacherAttendance.show(
                                                            session.id,
                                                        )}
                                                    >
                                                        <ScanBarcode className="mr-2 size-4" />
                                                        Scan Barcode & Kelola
                                                        Absensi
                                                    </Link>
                                                </Button>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>

                                <PaginationBar
                                    currentPage={safePage}
                                    totalItems={filteredSessions.length}
                                    pageSize={PAGE_SIZE}
                                    itemLabel="sesi absensi"
                                    onPageChange={setCurrentPage}
                                />
                            </>
                        )}
                    </>
                )}
            </div>
        </>
    );
}

TeacherAttendanceIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Absensi Siswa', href: teacherAttendance.index() },
    ],
};

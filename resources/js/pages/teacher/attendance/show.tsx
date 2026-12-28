import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCheck,
    CheckCircle2,
    Eye,
    FileSpreadsheet,
    Lock,
    ScanBarcode,
    Search,
    Unlock,
} from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { BarcodeCameraScanner } from '@/components/barcode-camera-scanner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { dashboard } from '@/routes';
import teacherAttendance from '@/routes/teacher/attendance';
import {
    ATTENDANCE_STATUS_BADGE_CLASSES,
    ATTENDANCE_STATUS_LABELS,
    formatDateOnly,
    formatDateTime,
} from '@/types/elearning';
import type {
    AttendanceRecordItem,
    AttendanceSessionItem,
    AttendanceStatus,
    StudentSummary,
} from '@/types/elearning';

type RosterItem = {
    student: StudentSummary;
    record: AttendanceRecordItem | null;
};

type Props = {
    session: AttendanceSessionItem;
    roster: RosterItem[];
};

type DraftOverride = {
    status?: AttendanceStatus;
    notes?: string;
};

type ScanFeedback = {
    type: 'success' | 'error';
    message: string;
};

const STATUS_OPTIONS: AttendanceStatus[] = [
    'present',
    'excused',
    'sick',
    'absent',
];

export default function TeacherAttendanceShow({ session, roster }: Props) {
    const [overrides, setOverrides] = useState<Record<number, DraftOverride>>(
        {},
    );
    const [savingBulk, setSavingBulk] = useState(false);
    const [scanningNis, setScanningNis] = useState(false);
    const [manualNis, setManualNis] = useState('');
    const [scanFeedback, setScanFeedback] = useState<ScanFeedback | null>(null);
    const { auth } = usePage().props;
    const isCoordinator = Boolean(auth.user?.is_attendance_coordinator);
    const homeroomClass = auth.user?.homeroom_class_code ?? null;
    const canRecapThisClass =
        isCoordinator ||
        (homeroomClass !== null && homeroomClass === session.class_code);
    const canRecapAnyClass = isCoordinator || homeroomClass !== null;

    const [toggling, setToggling] = useState(false);
    const [search, setSearch] = useState('');
    const canManage = session.can_manage !== false;

    const summary = useMemo(() => {
        const counts = {
            present: 0,
            excused: 0,
            sick: 0,
            absent: 0,
            unmarked: 0,
        };

        for (const item of roster) {
            if (!item.record) {
                counts.unmarked += 1;
            } else {
                counts[item.record.status] += 1;
            }
        }

        return counts;
    }, [roster]);

    const filteredRoster = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (query === '') {
            return roster;
        }

        return roster.filter(({ student }) => {
            const name = student.name.toLowerCase();
            const nis = (student.identity_number ?? '').toLowerCase();

            return name.includes(query) || nis.includes(query);
        });
    }, [roster, search]);

    const [sessionYear, sessionMonth] = session.session_date.split('-');
    const semester = Number(sessionMonth) <= 6 ? 'genap' : 'ganjil';
    const recapQuery = {
        ...(session.class_code ? { class_code: session.class_code } : {}),
        semester,
        year: Number(sessionYear),
    };
    const recapUrl = teacherAttendance.recap.url({ query: recapQuery });
    const exportUrl = teacherAttendance.recapExport.url({ query: recapQuery });

    const getDraftStatus = (item: RosterItem): AttendanceStatus =>
        overrides[item.student.id]?.status ?? item.record?.status ?? 'present';

    const getDraftNotes = (item: RosterItem): string =>
        overrides[item.student.id]?.notes ?? item.record?.notes ?? '';

    const updateStudentStatus = (
        studentId: number,
        status: AttendanceStatus,
    ) => {
        setOverrides((prev) => ({
            ...prev,
            [studentId]: { ...prev[studentId], status },
        }));
    };

    const updateStudentNotes = (studentId: number, notes: string) => {
        setOverrides((prev) => ({
            ...prev,
            [studentId]: { ...prev[studentId], notes },
        }));
    };

    const markAllPresent = () => {
        const next: Record<number, DraftOverride> = {};
        for (const item of roster) {
            next[item.student.id] = {
                ...overrides[item.student.id],
                status: 'present',
            };
        }
        setOverrides(next);
    };

    const submitScanNis = useCallback(
        (rawNis: string) => {
            const cleanNis = rawNis.trim();
            if (cleanNis === '' || !canManage) {
                return;
            }

            const matched = roster.find(
                ({ student }) =>
                    student.identity_number &&
                    student.identity_number.trim().toLowerCase() ===
                        cleanNis.toLowerCase(),
            );

            setScanningNis(true);
            router.post(
                teacherAttendance.scan.url(session.id),
                { nis: cleanNis },
                {
                    preserveScroll: true,
                    preserveState: true,
                    onSuccess: () => {
                        setManualNis('');
                        if (matched) {
                            setOverrides((prev) => {
                                const next = { ...prev };
                                delete next[matched.student.id];
                                return next;
                            });
                            setScanFeedback({
                                type: 'success',
                                message: `${matched.student.name} (NIS ${cleanNis}) berhasil dicatat HADIR.`,
                            });
                        } else {
                            setScanFeedback({
                                type: 'success',
                                message: `NIS ${cleanNis} berhasil dicatat HADIR.`,
                            });
                        }
                    },
                    onError: (errs) => {
                        setScanFeedback({
                            type: 'error',
                            message:
                                errs.nis ??
                                `Gagal memindai barcode NIS "${cleanNis}".`,
                        });
                    },
                    onFinish: () => {
                        setScanningNis(false);
                    },
                },
            );
        },
        [canManage, roster, session.id],
    );

    const handleManualScanSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        submitScanNis(manualNis);
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        if (!canManage) {
            return;
        }
        setSavingBulk(true);

        const records = roster.map((item) => ({
            student_id: item.student.id,
            status: getDraftStatus(item),
            notes: getDraftNotes(item),
        }));

        router.post(
            teacherAttendance.mark.url(session.id),
            { records },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => setOverrides({}),
                onFinish: () => setSavingBulk(false),
            },
        );
    };

    const handleToggle = () => {
        if (!canManage) {
            return;
        }
        setToggling(true);
        router.patch(
            teacherAttendance.toggle.url(session.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => setToggling(false),
            },
        );
    };

    return (
        <>
            <Head title={`Scan Absensi - ${session.title}`} />
            <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                                {session.title}
                            </h1>
                            <Badge
                                variant={
                                    session.is_open ? 'default' : 'secondary'
                                }
                            >
                                {session.is_open
                                    ? 'Sesi Dibuka'
                                    : 'Sesi Ditutup'}
                            </Badge>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Kelas{' '}
                            {session.class_code ??
                                session.classroom?.name ??
                                '-'}{' '}
                            • {formatDateOnly(session.session_date)}
                            {session.notes ? ` — ${session.notes}` : ''}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {canRecapThisClass ? (
                            <>
                                <Button variant="outline" asChild>
                                    <Link href={recapUrl}>
                                        <FileSpreadsheet className="mr-2 size-4" />
                                        Rekap Semester
                                    </Link>
                                </Button>
                                <Button
                                    asChild
                                    className="bg-[#168a53] text-white hover:bg-[#137546]"
                                >
                                    <a href={exportUrl}>
                                        <FileSpreadsheet className="mr-2 size-4" />
                                        Cetak Rekap Excel
                                    </a>
                                </Button>
                            </>
                        ) : canRecapAnyClass ? (
                            <Button variant="outline" asChild>
                                <Link href={teacherAttendance.recap()}>
                                    <FileSpreadsheet className="mr-2 size-4" />
                                    Rekap Kelas Wali ({homeroomClass})
                                </Link>
                            </Button>
                        ) : null}

                        {canManage && (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleToggle}
                                disabled={toggling}
                            >
                                {session.is_open ? (
                                    <>
                                        <Lock className="mr-2 size-4" />
                                        Tutup Sesi Absensi
                                    </>
                                ) : (
                                    <>
                                        <Unlock className="mr-2 size-4" />
                                        Buka Kembali Sesi
                                    </>
                                )}
                            </Button>
                        )}
                    </div>
                </div>

                {!canManage && (
                    <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3.5 text-xs text-amber-900 sm:text-sm dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
                        <Eye className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                        <div>
                            <span className="font-bold">
                                Mode Lihat Saja (Read-Only):
                            </span>{' '}
                            Absensi kelas ini sudah diambil oleh guru
                            {session.teacher?.name
                                ? ` (${session.teacher.name})`
                                : ' lain'}
                            . Anda hanya dapat melihat status kehadiran siswa
                            yang tercatat.
                        </div>
                    </div>
                )}

                {/* Summary Stat Pills */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 dark:border-emerald-900/50 dark:bg-emerald-950/30">
                        <div className="text-[11px] font-semibold text-emerald-700 uppercase dark:text-emerald-300">
                            Hadir
                        </div>
                        <div className="mt-0.5 text-xl font-extrabold text-emerald-800 dark:text-emerald-200">
                            {summary.present}
                        </div>
                    </div>
                    <div className="rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-3 dark:border-sky-900/50 dark:bg-sky-950/30">
                        <div className="text-[11px] font-semibold text-sky-700 uppercase dark:text-sky-300">
                            Izin
                        </div>
                        <div className="mt-0.5 text-xl font-extrabold text-sky-800 dark:text-sky-200">
                            {summary.excused}
                        </div>
                    </div>
                    <div className="rounded-xl border border-violet-200 bg-violet-50/70 px-4 py-3 dark:border-violet-900/50 dark:bg-violet-950/30">
                        <div className="text-[11px] font-semibold text-violet-700 uppercase dark:text-violet-300">
                            Sakit
                        </div>
                        <div className="mt-0.5 text-xl font-extrabold text-violet-800 dark:text-violet-200">
                            {summary.sick}
                        </div>
                    </div>
                    <div className="rounded-xl border border-rose-200 bg-rose-50/70 px-4 py-3 dark:border-rose-900/50 dark:bg-rose-950/30">
                        <div className="text-[11px] font-semibold text-rose-700 uppercase dark:text-rose-300">
                            Alpha
                        </div>
                        <div className="mt-0.5 text-xl font-extrabold text-rose-800 dark:text-rose-200">
                            {summary.absent}
                        </div>
                    </div>
                    <div className="col-span-2 rounded-xl border border-slate-200 bg-white px-4 py-3 sm:col-span-1 dark:border-slate-800 dark:bg-slate-900">
                        <div className="text-[11px] font-semibold text-slate-500 uppercase">
                            Belum Di-scan
                        </div>
                        <div className="mt-0.5 text-xl font-extrabold text-slate-800 dark:text-white">
                            {summary.unmarked} / {roster.length}
                        </div>
                    </div>
                </div>

                {/* Barcode Camera & NIS Scanner Card */}
                {canManage && (
                    <Card className="border-blue-200/80 dark:border-blue-900/50">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                                <ScanBarcode className="size-5 text-[#1e40af]" />
                                Scan Barcode NIS Siswa
                            </CardTitle>
                            <CardDescription>
                                Nyalakan kamera untuk men-scan barcode NIS yang
                                ditunjukkan siswa, atau gunakan alat scanner
                                barcode / ketik NIS di bawah ini.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {!session.is_open ? (
                                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
                                    Sesi absensi sedang ditutup. Klik tombol{' '}
                                    <strong>Buka Kembali Sesi</strong> di kanan
                                    atas untuk mengaktifkan pemindaian barcode.
                                </div>
                            ) : (
                                <>
                                    <BarcodeCameraScanner
                                        disabled={
                                            !session.is_open || !canManage
                                        }
                                        onDetected={submitScanNis}
                                    />

                                    <form
                                        onSubmit={handleManualScanSubmit}
                                        className="flex flex-wrap items-center gap-2 pt-1"
                                    >
                                        <div className="relative min-w-[220px] flex-1">
                                            <ScanBarcode className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                                            <Input
                                                value={manualNis}
                                                onChange={(e) =>
                                                    setManualNis(e.target.value)
                                                }
                                                placeholder="Ketik NIS siswa atau scan dengan alat USB barcode lalu tekan Enter..."
                                                className="pl-9"
                                                autoComplete="off"
                                            />
                                        </div>
                                        <Button
                                            type="submit"
                                            disabled={
                                                scanningNis ||
                                                manualNis.trim() === ''
                                            }
                                            className="bg-[#168a53] text-white hover:bg-[#137546]"
                                        >
                                            {scanningNis && <Spinner />}
                                            Catat Hadir (NIS)
                                        </Button>
                                    </form>
                                </>
                            )}

                            {scanFeedback && (
                                <div
                                    className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-semibold sm:text-sm ${
                                        scanFeedback.type === 'success'
                                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200'
                                            : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200'
                                    }`}
                                >
                                    {scanFeedback.type === 'success' ? (
                                        <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                                    ) : (
                                        <AlertCircle className="size-4 shrink-0 text-rose-600" />
                                    )}
                                    <span>{scanFeedback.message}</span>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}

                {/* Roster Card */}
                <Card>
                    <form onSubmit={handleSave}>
                        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
                            <div>
                                <CardTitle>Daftar Kehadiran Siswa</CardTitle>
                                <CardDescription>
                                    {canManage
                                        ? 'Siswa yang di-scan otomatis tercatat Hadir. Anda juga dapat menandai Izin, Sakit, atau Alpha secara manual di bawah ini.'
                                        : 'Daftar status kehadiran dan keterangan siswa yang tercatat pada sesi absensi ini.'}
                                </CardDescription>
                            </div>
                            {canManage && (
                                <div className="flex flex-wrap gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={markAllPresent}
                                        disabled={roster.length === 0}
                                    >
                                        <CheckCheck className="mr-2 size-4" />
                                        Tandai Semua Hadir
                                    </Button>
                                    <Button
                                        type="submit"
                                        size="sm"
                                        disabled={
                                            savingBulk || roster.length === 0
                                        }
                                    >
                                        {savingBulk && <Spinner />}
                                        Simpan Perubahan Manual
                                    </Button>
                                </div>
                            )}
                        </CardHeader>
                        <CardContent>
                            {roster.length === 0 ? (
                                <p className="py-6 text-center text-sm text-muted-foreground">
                                    Belum ada siswa yang terdaftar di kelas ini.
                                </p>
                            ) : (
                                <>
                                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                        <div className="relative w-full max-w-sm">
                                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                                            <Input
                                                value={search}
                                                onChange={(e) =>
                                                    setSearch(e.target.value)
                                                }
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        e.preventDefault();
                                                    }
                                                }}
                                                placeholder="Cari nama atau NIS siswa..."
                                                className="pl-9"
                                                autoComplete="off"
                                            />
                                        </div>
                                        {search.trim() !== '' && (
                                            <p className="text-xs text-muted-foreground">
                                                Menampilkan{' '}
                                                {filteredRoster.length} dari{' '}
                                                {roster.length} siswa
                                            </p>
                                        )}
                                    </div>

                                    {filteredRoster.length === 0 ? (
                                        <p className="py-6 text-center text-sm text-muted-foreground">
                                            Tidak ada siswa yang cocok dengan
                                            pencarian.
                                        </p>
                                    ) : (
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-left text-sm">
                                                <thead className="border-b text-xs text-muted-foreground uppercase">
                                                    <tr>
                                                        <th className="py-3 pr-4">
                                                            Siswa
                                                        </th>
                                                        <th className="whitespace-nowrap py-3 pr-4">
                                                            Status Tercatat
                                                        </th>
                                                        {canManage && (
                                                            <th className="w-[240px] min-w-[230px] whitespace-nowrap py-3 pr-4">
                                                                Ubah Status
                                                                Manual
                                                            </th>
                                                        )}
                                                        <th className="py-3">
                                                            Catatan
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y">
                                                    {filteredRoster.map(
                                                        (item) => {
                                                            const draftStatus =
                                                                getDraftStatus(
                                                                    item,
                                                                );
                                                            const draftNotes =
                                                                getDraftNotes(
                                                                    item,
                                                                );

                                                            return (
                                                                <tr
                                                                    key={
                                                                        item
                                                                            .student
                                                                            .id
                                                                    }
                                                                    className="align-middle"
                                                                >
                                                                    <td className="py-3 pr-4">
                                                                        <div className="font-medium">
                                                                            {
                                                                                item
                                                                                    .student
                                                                                    .name
                                                                            }
                                                                        </div>
                                                                        <div className="font-mono text-xs text-muted-foreground">
                                                                            {item
                                                                                .student
                                                                                .identity_number
                                                                                ? `NIS: ${item.student.identity_number}`
                                                                                : item
                                                                                      .student
                                                                                      .email}
                                                                        </div>
                                                                    </td>
                                                                    <td className="whitespace-nowrap py-3 pr-4">
                                                                        {item.record ? (
                                                                            <div className="space-y-0.5">
                                                                                <span
                                                                                    className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${ATTENDANCE_STATUS_BADGE_CLASSES[item.record.status]}`}
                                                                                >
                                                                                    {
                                                                                        ATTENDANCE_STATUS_LABELS[
                                                                                            item
                                                                                                .record
                                                                                                .status
                                                                                        ]
                                                                                    }
                                                                                </span>
                                                                                <div className="text-[11px] text-muted-foreground">
                                                                                    {formatDateTime(
                                                                                        item
                                                                                            .record
                                                                                            .checked_in_at,
                                                                                    )}
                                                                                </div>
                                                                            </div>
                                                                        ) : (
                                                                            <Badge variant="outline">
                                                                                Belum
                                                                                Di-scan
                                                                            </Badge>
                                                                        )}
                                                                    </td>
                                                                    {canManage && (
                                                                        <td className="w-[240px] min-w-[230px] whitespace-nowrap py-3 pr-4">
                                                                            <div className="inline-flex flex-nowrap items-center gap-1.5">
                                                                                {STATUS_OPTIONS.map(
                                                                                    (
                                                                                        status,
                                                                                    ) => (
                                                                                        <button
                                                                                            key={
                                                                                                status
                                                                                            }
                                                                                            type="button"
                                                                                            onClick={() =>
                                                                                                updateStudentStatus(
                                                                                                    item
                                                                                                        .student
                                                                                                        .id,
                                                                                                    status,
                                                                                                )
                                                                                            }
                                                                                            className={`shrink-0 whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                                                                                                draftStatus ===
                                                                                                status
                                                                                                    ? 'border-primary bg-primary text-primary-foreground shadow-2xs'
                                                                                                    : 'border-input bg-background hover:bg-accent'
                                                                                            }`}
                                                                                        >
                                                                                            {
                                                                                                ATTENDANCE_STATUS_LABELS[
                                                                                                    status
                                                                                                ]
                                                                                            }
                                                                                        </button>
                                                                                    ),
                                                                                )}
                                                                            </div>
                                                                        </td>
                                                                    )}
                                                                    <td className="py-3">
                                                                        {canManage ? (
                                                                            <Input
                                                                                value={
                                                                                    draftNotes
                                                                                }
                                                                                onChange={(
                                                                                    e,
                                                                                ) =>
                                                                                    updateStudentNotes(
                                                                                        item
                                                                                            .student
                                                                                            .id,
                                                                                        e
                                                                                            .target
                                                                                            .value,
                                                                                    )
                                                                                }
                                                                                placeholder="Catatan (misal izin/sakit)"
                                                                                className="h-8 min-w-[180px]"
                                                                            />
                                                                        ) : (
                                                                            <span className="text-xs text-muted-foreground">
                                                                                {item
                                                                                    .record
                                                                                    ?.notes ||
                                                                                    '-'}
                                                                            </span>
                                                                        )}
                                                                    </td>
                                                                </tr>
                                                            );
                                                        },
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </>
                            )}
                        </CardContent>
                    </form>
                </Card>
            </div>
        </>
    );
}

TeacherAttendanceShow.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Absensi Siswa', href: teacherAttendance.index() },
        { title: 'Scan Barcode Absensi', href: '#' },
    ],
};

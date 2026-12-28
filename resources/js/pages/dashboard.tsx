import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    CalendarDays,
    CheckCircle2,
    ClipboardList,
    FileSpreadsheet,
    Hand,
    IdCard,
    Mail,
    ScanBarcode,
    SquarePen,
    UserCog,
    Users,
} from 'lucide-react';
import { NisBarcodeCard } from '@/components/nis-barcode';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getValidIdentityNumber } from '@/lib/identity';
import profil from '@/routes/profil';
import studentAttendance from '@/routes/student/attendance';
import studentClassrooms from '@/routes/student/classrooms';
import teacherAccounts from '@/routes/teacher/accounts';
import teacherAttendance from '@/routes/teacher/attendance';
import teacherClassrooms from '@/routes/teacher/classrooms';
import {
    ATTENDANCE_STATUS_BADGE_CLASSES,
    ATTENDANCE_STATUS_LABELS,
    formatDateOnly,
    formatDateTime,
    type AttendanceSessionItem,
    type AttendanceStatus,
} from '@/types/elearning';

type TeacherDashboardProps = {
    role: 'teacher';
    stats: {
        classrooms_count: number;
        class_groups_count: number;
        students_count: number;
        open_sessions_count: number;
        today_scanned_count: number;
    };
    recentSessions: AttendanceSessionItem[];
};

type StudentDashboardProps = {
    role: 'student';
    classCode: string | null;
    stats: {
        attendance_present_count: number;
        attendance_excused_sick_count: number;
        attendance_absent_count: number;
        attendance_total_count: number;
    };
    todayStatus: {
        session_title: string;
        teacher_name: string | null;
        is_open: boolean;
        status: AttendanceStatus | null;
        checked_in_at: string | null;
    } | null;
};

type Props = TeacherDashboardProps | StudentDashboardProps;

const ATTENDANCE_RULES = [
    'Absensi kehadiran menggunakan sistem scan barcode berbasis Nomor Induk Siswa (NIS).',
    'Pencatatan kehadiran hanya dapat dilakukan oleh Guru melalui pemindaian kamera atau daftar kelas.',
    'Siswa cukup menunjukkan Kartu Barcode NIS di layar HP atau kartu cetak kepada guru untuk di-scan.',
    'Satu kelas cukup diabsen satu kali setiap hari dan berlaku sebagai rekaman kehadiran harian kelas.',
    'Bagi siswa yang berhalangan hadir (Sakit atau Izin), wali murid/siswa wajib melapor agar guru mencatat keterangannya.',
    'Periksa jadwal pelajaran harian (Senin–Jumat) dan jaga kerahasiaan akun masing-masing.',
];

export default function Dashboard(props: Props) {
    const { auth } = usePage().props;
    const user = auth.user;
    const isTeacher = props.role === 'teacher';
    const isCoordinator = isTeacher && Boolean(user?.is_attendance_coordinator);
    const isScheduleManager = isTeacher && Boolean(user?.is_schedule_manager);
    const canRecap =
        isTeacher && (isCoordinator || Boolean(user?.homeroom_class_code));
    const idLabel = isTeacher ? 'NUPTK' : 'NIS';
    const validIdentity = getValidIdentityNumber(
        user?.role,
        user?.identity_number,
    );

    return (
        <>
            <Head title="Dashboard | Sistem Absensi SMKS Al-Madani" />

            <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
                {/* Top Royal-Blue Welcome Banner */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#1e3a8a] via-[#1e40af] to-[#2563eb] px-6 py-4 text-white shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/15 text-amber-300">
                            <Hand className="size-5" />
                        </div>
                        <div>
                            <h1 className="text-base font-bold tracking-tight sm:text-lg">
                                Selamat Datang,{' '}
                                <span className="uppercase">{user?.name}</span>
                            </h1>
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-blue-100">
                                <span className="inline-flex items-center gap-1">
                                    <Mail className="size-3.5" />
                                    Email: <strong>{user?.email}</strong>
                                </span>
                                <span>•</span>
                                <span className="inline-flex items-center gap-1">
                                    <IdCard className="size-3.5" />
                                    {idLabel}:{' '}
                                    <strong>{validIdentity ?? '-'}</strong>
                                </span>
                            </div>
                        </div>
                    </div>

                    <Link
                        href={profil.index()}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#1e3a8a] shadow-xs transition hover:bg-blue-50"
                    >
                        <SquarePen className="size-3.5" />
                        Perbarui Profil
                    </Link>
                </div>

                {props.role === 'student' ? (
                    <>
                        {/* Student NIS Barcode Ready to Show Teacher */}
                        <NisBarcodeCard
                            nis={user?.identity_number}
                            studentName={user?.name ?? 'Siswa'}
                            classCode={props.classCode}
                            compact
                        />

                        {/* Student Stats & Quick Actions */}
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/30">
                                <div className="text-xs font-semibold text-emerald-700 uppercase dark:text-emerald-300">
                                    Total Hadir
                                </div>
                                <div className="mt-1 text-2xl font-extrabold text-emerald-800 dark:text-emerald-200">
                                    {props.stats.attendance_present_count}
                                </div>
                                <div className="mt-0.5 text-[11px] text-emerald-700/80 dark:text-emerald-300/80">
                                    Dari {props.stats.attendance_total_count}{' '}
                                    sesi pertemuan
                                </div>
                            </div>

                            <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 dark:border-sky-900/50 dark:bg-sky-950/30">
                                <div className="text-xs font-semibold text-sky-700 uppercase dark:text-sky-300">
                                    Izin / Sakit
                                </div>
                                <div className="mt-1 text-2xl font-extrabold text-sky-800 dark:text-sky-200">
                                    {props.stats.attendance_excused_sick_count}
                                </div>
                                <div className="mt-0.5 text-[11px] text-sky-700/80 dark:text-sky-300/80">
                                    Tercatat dengan keterangan
                                </div>
                            </div>

                            <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 dark:border-rose-900/50 dark:bg-rose-950/30">
                                <div className="text-xs font-semibold text-rose-700 uppercase dark:text-rose-300">
                                    Alpha
                                </div>
                                <div className="mt-1 text-2xl font-extrabold text-rose-800 dark:text-rose-200">
                                    {props.stats.attendance_absent_count}
                                </div>
                                <div className="mt-0.5 text-[11px] text-rose-700/80 dark:text-rose-300/80">
                                    Tanpa keterangan
                                </div>
                            </div>

                            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                                <div className="text-xs font-semibold text-slate-500 uppercase">
                                    Status Hari Ini
                                </div>
                                <div className="mt-2">
                                    {props.todayStatus?.status ? (
                                        <span
                                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${ATTENDANCE_STATUS_BADGE_CLASSES[props.todayStatus.status]}`}
                                        >
                                            <CheckCircle2 className="size-3.5" />
                                            {
                                                ATTENDANCE_STATUS_LABELS[
                                                    props.todayStatus.status
                                                ]
                                            }
                                        </span>
                                    ) : (
                                        <Badge variant="outline">
                                            Belum Di-scan Guru
                                        </Badge>
                                    )}
                                </div>
                                <div className="mt-1.5 text-[11px] text-muted-foreground">
                                    {props.todayStatus?.checked_in_at
                                        ? formatDateTime(
                                              props.todayStatus.checked_in_at,
                                          )
                                        : 'Tunjukkan barcode ke guru'}
                                </div>
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <Link
                                href={studentClassrooms.index()}
                                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-xs dark:border-slate-800 dark:bg-slate-900"
                            >
                                <div className="flex items-center gap-3.5">
                                    <span className="flex size-11 items-center justify-center rounded-xl bg-blue-50 text-[#1e40af] dark:bg-blue-950/60 dark:text-blue-300">
                                        <CalendarDays className="size-5" />
                                    </span>
                                    <div>
                                        <div className="font-bold text-slate-800 dark:text-white">
                                            Jadwal Pelajaran Mingguan
                                        </div>
                                        <div className="text-xs text-slate-500">
                                            Lihat jadwal terpadu Senin – Jumat
                                        </div>
                                    </div>
                                </div>
                                <ArrowRight className="size-4 text-slate-400" />
                            </Link>

                            <Link
                                href={studentAttendance.index()}
                                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-emerald-300 hover:shadow-xs dark:border-slate-800 dark:bg-slate-900"
                            >
                                <div className="flex items-center gap-3.5">
                                    <span className="flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                                        <ScanBarcode className="size-5" />
                                    </span>
                                    <div>
                                        <div className="font-bold text-slate-800 dark:text-white">
                                            Barcode & Riwayat Absensi
                                        </div>
                                        <div className="text-xs text-slate-500">
                                            Cetak kartu barcode & cek riwayat
                                            hadir
                                        </div>
                                    </div>
                                </div>
                                <ArrowRight className="size-4 text-slate-400" />
                            </Link>
                        </div>
                    </>
                ) : (
                    <>
                        {/* Teacher Stats */}
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="rounded-2xl border border-blue-200 bg-[#eef4ff]/60 p-4 dark:border-blue-900/50 dark:bg-blue-950/30">
                                <div className="text-xs font-semibold text-[#1e40af] uppercase dark:text-blue-300">
                                    Kelas Diampu
                                </div>
                                <div className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                                    {props.stats.class_groups_count}
                                </div>
                                <div className="mt-0.5 text-[11px] text-slate-500">
                                    {props.stats.classrooms_count} jadwal mapel
                                    terdaftar
                                </div>
                            </div>

                            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                                <div className="text-xs font-semibold text-slate-500 uppercase">
                                    Total Siswa
                                </div>
                                <div className="mt-1 flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
                                    <Users className="size-5 text-slate-400" />
                                    {props.stats.students_count}
                                </div>
                                <div className="mt-0.5 text-[11px] text-slate-500">
                                    Siswa terdaftar di kelas
                                </div>
                            </div>

                            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/30">
                                <div className="text-xs font-semibold text-emerald-700 uppercase dark:text-emerald-300">
                                    Di-scan Hadir Hari Ini
                                </div>
                                <div className="mt-1 text-2xl font-extrabold text-emerald-800 dark:text-emerald-200">
                                    {props.stats.today_scanned_count}
                                </div>
                                <div className="mt-0.5 text-[11px] text-emerald-700/80 dark:text-emerald-300/80">
                                    Siswa tercatat hadir hari ini
                                </div>
                            </div>

                            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900/50 dark:bg-amber-950/30">
                                <div className="text-xs font-semibold text-amber-700 uppercase dark:text-amber-300">
                                    Sesi Sedang Dibuka
                                </div>
                                <div className="mt-1 text-2xl font-extrabold text-amber-800 dark:text-amber-200">
                                    {props.stats.open_sessions_count}
                                </div>
                                <div className="mt-0.5 text-[11px] text-amber-700/80 dark:text-amber-300/80">
                                    Siap menerima scan barcode
                                </div>
                            </div>
                        </div>

                        {/* Teacher Quick Actions */}
                        <div className="grid gap-4 sm:grid-cols-2">
                            {!isScheduleManager && (
                                <Link
                                    href={teacherAttendance.index()}
                                    className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-white p-5 transition hover:border-emerald-400 hover:shadow-xs dark:border-emerald-900/60 dark:bg-slate-900"
                                >
                                    <div className="flex items-center gap-3.5">
                                        <span className="flex size-11 items-center justify-center rounded-xl bg-emerald-600 text-white">
                                            <ScanBarcode className="size-5" />
                                        </span>
                                        <div>
                                            <div className="font-bold text-slate-800 dark:text-white">
                                                Scan Barcode & Absensi Siswa
                                            </div>
                                            <div className="text-xs text-slate-500">
                                                Buka kamera scanner untuk
                                                mengabsen barcode NIS siswa
                                            </div>
                                        </div>
                                    </div>
                                    <ArrowRight className="size-4 text-slate-400" />
                                </Link>
                            )}

                            {canRecap && (
                                <Link
                                    href={teacherAttendance.recap()}
                                    className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-emerald-300 hover:shadow-xs dark:border-slate-800 dark:bg-slate-900"
                                >
                                    <div className="flex items-center gap-3.5">
                                        <span className="flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                                            <FileSpreadsheet className="size-5" />
                                        </span>
                                        <div>
                                            <div className="font-bold text-slate-800 dark:text-white">
                                                Rekap Absensi Semester
                                            </div>
                                            <div className="text-xs text-slate-500">
                                                Lihat rekap bulanan (S/I/A) &
                                                unduh Excel (.xlsx)
                                            </div>
                                        </div>
                                    </div>
                                    <ArrowRight className="size-4 text-slate-400" />
                                </Link>
                            )}

                            {!isCoordinator && (
                                <Link
                                    href={teacherClassrooms.index()}
                                    className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-xs dark:border-slate-800 dark:bg-slate-900"
                                >
                                    <div className="flex items-center gap-3.5">
                                        <span className="flex size-11 items-center justify-center rounded-xl bg-blue-50 text-[#1e40af] dark:bg-blue-950/60 dark:text-blue-300">
                                            <CalendarDays className="size-5" />
                                        </span>
                                        <div>
                                            <div className="font-bold text-slate-800 dark:text-white">
                                                {isScheduleManager
                                                    ? 'Kelola Jadwal Pelajaran'
                                                    : 'Jadwal Mengajar Mingguan'}
                                            </div>
                                            <div className="text-xs text-slate-500">
                                                Tampilan jadwal terpadu Senin –
                                                Jumat
                                            </div>
                                        </div>
                                    </div>
                                    <ArrowRight className="size-4 text-slate-400" />
                                </Link>
                            )}

                            {isScheduleManager && (
                                <Link
                                    href={teacherAccounts.index()}
                                    className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-xs dark:border-slate-800 dark:bg-slate-900"
                                >
                                    <div className="flex items-center gap-3.5">
                                        <span className="flex size-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                                            <UserCog className="size-5" />
                                        </span>
                                        <div>
                                            <div className="font-bold text-slate-800 dark:text-white">
                                                Kelola Akun Guru & Siswa
                                            </div>
                                            <div className="text-xs text-slate-500">
                                                Atur data akun, wali kelas, dan
                                                NIS barcode siswa
                                            </div>
                                        </div>
                                    </div>
                                    <ArrowRight className="size-4 text-slate-400" />
                                </Link>
                            )}
                        </div>

                        {/* Recent Attendance Sessions */}
                        {!isScheduleManager &&
                            props.recentSessions.length > 0 && (
                                <Card>
                                    <CardHeader className="py-4">
                                        <CardTitle className="text-base">
                                            Sesi Absensi Terbaru
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-2.5">
                                        {props.recentSessions.map((session) => (
                                            <div
                                                key={session.id}
                                                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 text-xs sm:text-sm"
                                            >
                                                <div>
                                                    <div className="font-semibold text-slate-800 dark:text-white">
                                                        {session.title}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        Kelas{' '}
                                                        {session.class_code ??
                                                            '-'}{' '}
                                                        •{' '}
                                                        {formatDateOnly(
                                                            session.session_date,
                                                        )}{' '}
                                                        •{' '}
                                                        {session.records_count ??
                                                            0}{' '}
                                                        siswa tercatat
                                                    </div>
                                                </div>
                                                <Button
                                                    size="sm"
                                                    variant={
                                                        session.is_open
                                                            ? 'default'
                                                            : 'outline'
                                                    }
                                                    asChild
                                                >
                                                    <Link
                                                        href={teacherAttendance.show(
                                                            session.id,
                                                        )}
                                                    >
                                                        <ScanBarcode className="mr-1.5 size-3.5" />
                                                        {session.is_open
                                                            ? 'Scan Barcode'
                                                            : 'Lihat Detail'}
                                                    </Link>
                                                </Button>
                                            </div>
                                        ))}
                                    </CardContent>
                                </Card>
                            )}
                    </>
                )}

                {/* Attendance Guidelines Card */}
                <Card>
                    <CardHeader className="py-4">
                        <CardTitle className="flex items-center gap-2 text-sm font-bold sm:text-base">
                            <ClipboardList className="size-4 text-[#1e40af]" />
                            Panduan Sistem Absensi Barcode SMKS Al-Madani
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ol className="grid gap-2 text-xs text-slate-600 sm:grid-cols-2 dark:text-slate-300">
                            {ATTENDANCE_RULES.map((rule, index) => (
                                <li
                                    key={index}
                                    className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50"
                                >
                                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#1e40af] text-[11px] font-bold text-white">
                                        {index + 1}
                                    </span>
                                    <span className="leading-relaxed">
                                        {rule}
                                    </span>
                                </li>
                            ))}
                        </ol>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

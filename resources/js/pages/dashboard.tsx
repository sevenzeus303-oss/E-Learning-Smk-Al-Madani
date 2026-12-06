import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpen,
    CalendarDays,
    ChevronRight,
    ClipboardCheck,
    ClipboardList,
    FileQuestion,
    FileText,
    Hand,
    IdCard,
    Mail,
    SquarePen,
    UserCog,
} from 'lucide-react';
import { useInitials } from '@/hooks/use-initials';
import { dashboard } from '@/routes';
import profil from '@/routes/profil';
import studentAssignments from '@/routes/student/assignments';
import studentClassrooms from '@/routes/student/classrooms';
import studentQuizzes from '@/routes/student/quizzes';
import teacherAccounts from '@/routes/teacher/accounts';
import teacherAssignments from '@/routes/teacher/assignments';
import teacherAttendance from '@/routes/teacher/attendance';
import teacherClassrooms from '@/routes/teacher/classrooms';
import teacherQuizzes from '@/routes/teacher/quizzes';

type TeacherDashboardProps = {
    role: 'teacher';
    stats: {
        classrooms_count: number;
        students_count: number;
        open_sessions_count: number;
        pending_grading_count: number;
    };
};

type StudentDashboardProps = {
    role: 'student';
    stats: {
        classrooms_count: number;
        attendance_present_count: number;
        attendance_total_count: number;
        pending_assignments_count: number;
    };
};

type Props = TeacherDashboardProps | StudentDashboardProps;

const ACADEMIC_RULES = [
    'Presensi kehadiran dilakukan sekali setiap hari untuk kelas Anda dan dicatat oleh satu guru.',
    'Pastikan koneksi internet menggunakan Wi-Fi atau paket data pribadi yang stabil selama pembelajaran & kuis.',
    'Pengumpulan form tugas wajib dilakukan sebelum batas waktu (deadline) yang ditentukan oleh guru pengampu.',
    'Saat mengerjakan Kuis Online, baca setiap butir soal dengan teliti sebelum mengirimkan jawaban akhir.',
    'Gunakan email aktif pada menu Profil dan perbarui password akun secara berkala demi keamanan akun.',
    'Segala bentuk pengerjaan tugas maupun kuis diawasi oleh guru mata pelajaran SMK Al-Madani.',
];

export default function Dashboard(props: Props) {
    const { auth } = usePage().props;
    const getInitials = useInitials();
    const user = auth.user;
    const isTeacher = props.role === 'teacher';
    const isCoordinator = isTeacher && Boolean(user?.is_attendance_coordinator);
    const isScheduleManager = isTeacher && Boolean(user?.is_schedule_manager);
    const idLabel = isTeacher ? 'NIP' : 'NIS';

    const jadwalUrl = isTeacher
        ? isCoordinator
            ? teacherAttendance.index.url()
            : teacherClassrooms.index.url()
        : studentClassrooms.index.url();
    const tugasUrl = isTeacher
        ? teacherAssignments.index.url()
        : studentAssignments.index.url();
    const kuisUrl = isTeacher
        ? teacherQuizzes.index.url()
        : studentQuizzes.index.url();

    return (
        <>
            <Head title="Dashboard | E-Learning SMK Al-Madani" />

            <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
                {/* Top Royal-Blue Welcome Banner (Screenshot 1) */}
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
                                    <strong>
                                        {user?.identity_number ?? user?.id}
                                    </strong>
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

                {/* Main 2-Column Content Grid */}
                <div className="grid items-start gap-6 lg:grid-cols-12">
                    {/* Left Column: Profile Card + Panduan */}
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
                        <div className="h-24 bg-gradient-to-r from-[#1e3a8a] to-[#1d4ed8]" />

                        <div className="px-6 pb-6">
                            <div className="relative mx-auto -mt-10 flex size-20 items-center justify-center rounded-full border-4 border-white bg-[#1e40af] text-2xl font-bold text-white shadow-md dark:border-slate-900">
                                {getInitials(user?.name ?? 'U')}
                                <span className="absolute right-0.5 bottom-0.5 size-4 rounded-full border-2 border-white bg-emerald-500 dark:border-slate-900" />
                            </div>

                            <div className="mt-3 text-center">
                                <h2 className="text-base font-bold text-slate-800 uppercase dark:text-white">
                                    {user?.name}
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                    {user?.email}
                                </p>
                                <div className="mt-2.5 inline-block rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-[11px] font-bold text-[#1e40af] dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300">
                                    {idLabel}:{' '}
                                    {user?.identity_number ?? user?.id}
                                </div>
                            </div>

                            <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
                                <div className="mb-3 flex items-center justify-between">
                                    <span className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-600 uppercase dark:text-slate-300">
                                        <BookOpen className="size-3.5 text-emerald-600" />
                                        {isTeacher
                                            ? 'Panduan Guru'
                                            : 'Panduan Siswa'}
                                    </span>
                                    <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800">
                                        Panduan
                                    </span>
                                </div>

                                <div className="space-y-2.5">
                                    <Link
                                        href={jadwalUrl}
                                        className="flex items-center justify-between rounded-xl border border-slate-200 p-3 transition hover:border-blue-300 hover:bg-blue-50/40 dark:border-slate-800 dark:hover:bg-slate-800"
                                    >
                                        <div className="flex items-center gap-3">
                                            <span className="flex size-9 items-center justify-center rounded-lg bg-blue-50 text-[#1e40af] dark:bg-blue-950 dark:text-blue-300">
                                                <CalendarDays className="size-4" />
                                            </span>
                                            <div>
                                                <div className="text-xs font-bold text-slate-800 dark:text-white">
                                                    {isScheduleManager
                                                        ? 'Jadwal Mata Pelajaran'
                                                        : 'Panduan Presensi Kelas'}
                                                </div>
                                                <div className="text-[11px] text-slate-400">
                                                    {isScheduleManager
                                                        ? 'Kelola Jadwal Semua Kelas'
                                                        : 'Jadwal & Absensi Online'}
                                                </div>
                                            </div>
                                        </div>
                                        <ChevronRight className="size-4 text-slate-400" />
                                    </Link>

                                    {isScheduleManager && (
                                        <Link
                                            href={teacherAccounts.index()}
                                            className="flex items-center justify-between rounded-xl border border-slate-200 p-3 transition hover:border-indigo-300 hover:bg-indigo-50/40 dark:border-slate-800 dark:hover:bg-slate-800"
                                        >
                                            <div className="flex items-center gap-3">
                                                <span className="flex size-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
                                                    <UserCog className="size-4" />
                                                </span>
                                                <div>
                                                    <div className="text-xs font-bold text-slate-800 dark:text-white">
                                                        Kelola Akun
                                                    </div>
                                                    <div className="text-[11px] text-slate-400">
                                                        Guru & Siswa
                                                    </div>
                                                </div>
                                            </div>
                                            <ChevronRight className="size-4 text-slate-400" />
                                        </Link>
                                    )}

                                    {!isScheduleManager && (
                                        <Link
                                            href={tugasUrl}
                                            className="flex items-center justify-between rounded-xl border border-slate-200 p-3 transition hover:border-amber-300 hover:bg-amber-50/40 dark:border-slate-800 dark:hover:bg-slate-800"
                                        >
                                            <div className="flex items-center gap-3">
                                                <span className="flex size-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-300">
                                                    <FileText className="size-4" />
                                                </span>
                                                <div>
                                                    <div className="text-xs font-bold text-slate-800 dark:text-white">
                                                        Tugas Pertemuan
                                                    </div>
                                                    <div className="text-[11px] text-slate-400">
                                                        {isTeacher
                                                            ? 'Form & Penilaian Tugas'
                                                            : 'Kirim Tugas Guru'}
                                                    </div>
                                                </div>
                                            </div>
                                            <ChevronRight className="size-4 text-slate-400" />
                                        </Link>
                                    )}

                                    {!isCoordinator && !isScheduleManager && (
                                        <Link
                                            href={kuisUrl}
                                            className="flex items-center justify-between rounded-xl border border-slate-200 p-3 transition hover:border-emerald-300 hover:bg-emerald-50/40 dark:border-slate-800 dark:hover:bg-slate-800"
                                        >
                                            <div className="flex items-center gap-3">
                                                <span className="flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300">
                                                    <FileQuestion className="size-4" />
                                                </span>
                                                <div>
                                                    <div className="text-xs font-bold text-slate-800 dark:text-white">
                                                        Panduan Kuis
                                                    </div>
                                                    <div className="text-[11px] text-slate-400">
                                                        Kuis Online Mata
                                                        Pelajaran
                                                    </div>
                                                </div>
                                            </div>
                                            <ChevronRight className="size-4 text-slate-400" />
                                        </Link>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: 3 Colored Shortcut Cards + Rules Card */}
                    <div className="space-y-6 lg:col-span-8">
                        <div className="grid gap-4 md:grid-cols-3">
                            {/* Card 1: Jadwal Mata Pelajaran */}
                            <div className="flex flex-col justify-between rounded-2xl border border-t-[3px] border-slate-200 border-t-[#3b82f6] bg-white p-5 shadow-xs dark:border-slate-800 dark:border-t-[#3b82f6] dark:bg-slate-900">
                                <div>
                                    <div className="flex items-center gap-3">
                                        <span className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-[#1e40af] dark:bg-blue-950 dark:text-blue-300">
                                            {isCoordinator ? (
                                                <ClipboardCheck className="size-5" />
                                            ) : (
                                                <CalendarDays className="size-5" />
                                            )}
                                        </span>
                                        <div>
                                            <h3 className="text-sm font-bold text-slate-800 dark:text-white">
                                                {isCoordinator
                                                    ? 'Absensi Semua Kelas'
                                                    : isScheduleManager
                                                      ? 'Kelola Jadwal Semua Kelas'
                                                      : 'Jadwal Mata Pelajaran'}
                                            </h3>
                                            <p className="text-[11px] text-slate-400">
                                                {isCoordinator
                                                    ? 'Kelas 10 s.d. 12'
                                                    : `${props.stats.classrooms_count} Kelas Terdaftar`}
                                            </p>
                                        </div>
                                    </div>
                                    <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                        {isCoordinator
                                            ? 'Catat kehadiran harian dan unduh rekap semester untuk seluruh kelas 10 sampai 12.'
                                            : isScheduleManager
                                              ? 'Buat dan atur jadwal mata pelajaran untuk seluruh kelas beserta guru pengampunya.'
                                              : isTeacher
                                                ? 'Kelola jadwal kelas, buka sesi absensi, dan catat kehadiran siswa.'
                                                : 'Akses jadwal mata pelajaran hari ini dan lakukan absensi kelas.'}
                                    </p>
                                </div>
                                <Link
                                    href={
                                        isCoordinator
                                            ? teacherAttendance.index()
                                            : jadwalUrl
                                    }
                                    className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/50 py-2 text-xs font-semibold text-[#1e40af] transition hover:bg-blue-100/70 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300"
                                >
                                    {isCoordinator
                                        ? 'Buka Absensi'
                                        : isScheduleManager
                                          ? 'Kelola Jadwal'
                                          : 'Buka Jadwal Pelajaran'}
                                    <ArrowRight className="size-3.5" />
                                </Link>
                            </div>

                            {isScheduleManager && (
                                <div className="flex flex-col justify-between rounded-2xl border border-t-[3px] border-slate-200 border-t-indigo-500 bg-white p-5 shadow-xs dark:border-slate-800 dark:border-t-indigo-500 dark:bg-slate-900">
                                    <div>
                                        <div className="flex items-center gap-3">
                                            <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
                                                <UserCog className="size-5" />
                                            </span>
                                            <div>
                                                <h3 className="text-sm font-bold text-slate-800 dark:text-white">
                                                    Kelola Akun
                                                </h3>
                                                <p className="text-[11px] text-slate-400">
                                                    Akun Guru & Siswa
                                                </p>
                                            </div>
                                        </div>
                                        <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                            Tambah akun guru dan siswa, perbarui
                                            data, atur akses khusus, reset
                                            password, atau hapus akun.
                                        </p>
                                    </div>
                                    <Link
                                        href={teacherAccounts.index()}
                                        className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/50 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100/70 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-300"
                                    >
                                        Buka Kelola Akun
                                        <ArrowRight className="size-3.5" />
                                    </Link>
                                </div>
                            )}

                            {/* Card 2: Tugas Kelas */}
                            {!isScheduleManager && (
                                <div className="flex flex-col justify-between rounded-2xl border border-t-[3px] border-slate-200 border-t-amber-400 bg-white p-5 shadow-xs dark:border-slate-800 dark:border-t-amber-400 dark:bg-slate-900">
                                    <div>
                                        <div className="flex items-center gap-3">
                                            <span className="flex size-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-300">
                                                <FileText className="size-5" />
                                            </span>
                                            <div>
                                                <h3 className="text-sm font-bold text-slate-800 dark:text-white">
                                                    Form & Tugas
                                                </h3>
                                                <p className="text-[11px] text-slate-400">
                                                    {props.role === 'teacher'
                                                        ? `${props.stats.pending_grading_count} Menunggu Nilai`
                                                        : `${props.stats.pending_assignments_count} Tugas Aktif`}
                                                </p>
                                            </div>
                                        </div>
                                        <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                            {isTeacher
                                                ? 'Buat form tugas untuk siswa, unduh jawaban, dan berikan penilaian.'
                                                : 'Lihat instruksi tugas dari guru dan unggah berkas jawaban Anda.'}
                                        </p>
                                    </div>
                                    <Link
                                        href={tugasUrl}
                                        className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50/50 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-100/70 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300"
                                    >
                                        Buka Ruang Tugas
                                        <ArrowRight className="size-3.5" />
                                    </Link>
                                </div>
                            )}

                            {/* Card 3: Kuis Online */}
                            {!isCoordinator && !isScheduleManager && (
                                <div className="flex flex-col justify-between rounded-2xl border border-t-[3px] border-slate-200 border-t-emerald-500 bg-white p-5 shadow-xs dark:border-slate-800 dark:border-t-emerald-500 dark:bg-slate-900">
                                    <div>
                                        <div className="flex items-center gap-3">
                                            <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300">
                                                <FileQuestion className="size-5" />
                                            </span>
                                            <div>
                                                <h3 className="text-sm font-bold text-slate-800 dark:text-white">
                                                    Kuis Online
                                                </h3>
                                                <p className="text-[11px] text-slate-400">
                                                    Evaluasi Mata Pelajaran
                                                </p>
                                            </div>
                                        </div>
                                        <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                            {isTeacher
                                                ? 'Susun soal kuis pilihan ganda dan pantau rekap nilai otomatis siswa.'
                                                : 'Kerjakan kuis pertemuan pada mata pelajaran yang Anda ikuti.'}
                                        </p>
                                    </div>
                                    <Link
                                        href={kuisUrl}
                                        className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/50 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100/70 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
                                    >
                                        Buka Kuis
                                        <ArrowRight className="size-3.5" />
                                    </Link>
                                </div>
                            )}
                        </div>

                        {/* Numbered Rules Card (Screenshot 1 bottom-right) */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
                                <div className="flex items-center gap-3">
                                    <span className="flex size-9 items-center justify-center rounded-lg bg-blue-50 text-[#1e40af] dark:bg-blue-950 dark:text-blue-300">
                                        <ClipboardList className="size-4" />
                                    </span>
                                    <div>
                                        <h3 className="text-sm font-bold text-slate-800 sm:text-base dark:text-white">
                                            Tata Tertib Presensi, Tugas & Kuis
                                            Online
                                        </h3>
                                        <p className="text-xs text-slate-400">
                                            Ketentuan yang wajib dipatuhi pada
                                            E-Learning SMK Al-Madani
                                        </p>
                                    </div>
                                </div>
                                <span className="rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white">
                                    Wajib
                                </span>
                            </div>

                            <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                                {ACADEMIC_RULES.map((rule, index) => (
                                    <div
                                        key={index}
                                        className="flex items-center gap-3.5 py-3 text-xs text-slate-700 sm:text-[13px] dark:text-slate-300"
                                    >
                                        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#2563eb] text-xs font-bold text-white">
                                            {index + 1}
                                        </span>
                                        <span>{rule}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: dashboard() }],
};

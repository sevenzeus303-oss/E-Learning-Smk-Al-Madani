import { Link, router, usePage } from '@inertiajs/react';
import {
    CalendarDays,
    FileSpreadsheet,
    LayoutGrid,
    LogOut,
    ScanBarcode,
    User as UserIcon,
    UserCog,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import {
    Sidebar,
    SidebarContent,
    SidebarHeader,
    useSidebar,
} from '@/components/ui/sidebar';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { dashboard, logout } from '@/routes';
import profil from '@/routes/profil';
import studentAttendance from '@/routes/student/attendance';
import studentClassrooms from '@/routes/student/classrooms';
import teacherAccounts from '@/routes/teacher/accounts';
import teacherAttendance from '@/routes/teacher/attendance';
import teacherClassrooms from '@/routes/teacher/classrooms';

export function AppSidebar() {
    const page = usePage();
    const { auth } = page.props;
    const currentUrl = page.url;
    const isTeacher = auth.user?.role === 'teacher';
    const isCoordinator =
        isTeacher && Boolean(auth.user?.is_attendance_coordinator);
    const isScheduleManager =
        isTeacher && Boolean(auth.user?.is_schedule_manager);
    const canRecap =
        isTeacher && (isCoordinator || Boolean(auth.user?.homeroom_class_code));
    const { state } = useSidebar();
    const isCollapsed = state === 'collapsed';

    const jadwalHref = isTeacher
        ? teacherClassrooms.index.url()
        : studentClassrooms.index.url();
    const attendanceHref = isTeacher
        ? teacherAttendance.index.url()
        : studentAttendance.index.url();

    const isDashboardActive = currentUrl.startsWith('/dashboard');
    const isProfilActive =
        currentUrl.startsWith('/profil') || currentUrl.startsWith('/settings');
    const isAccountsActive = currentUrl.startsWith('/teacher/accounts');
    const isJadwalActive =
        currentUrl.startsWith('/teacher/classrooms') ||
        currentUrl.startsWith('/student/classrooms') ||
        currentUrl.startsWith('/student/schedule');
    const isRecapActive = currentUrl.startsWith('/teacher/attendance/recap');
    const isAttendanceActive =
        !isRecapActive &&
        (currentUrl.startsWith('/teacher/attendance') ||
            currentUrl.startsWith('/student/attendance'));

    const handleLogout = () => {
        router.post(logout.url());
    };

    return (
        <Sidebar collapsible="icon" variant="sidebar">
            <SidebarHeader className="flex h-16 justify-center border-b border-slate-100 px-3 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-0 dark:border-slate-800">
                <Link
                    href={dashboard()}
                    prefetch
                    className="flex items-center rounded-xl px-1.5 py-1 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0"
                >
                    <AppLogo />
                </Link>
            </SidebarHeader>

            <SidebarContent className="px-3 py-4 group-data-[collapsible=icon]:px-2">
                <div className="mb-2 px-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase group-data-[collapsible=icon]:hidden">
                    Menu Utama
                </div>

                <nav className="space-y-2">
                    {/* 1. Dashboard */}
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Link
                                href={dashboard()}
                                className={`flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm transition group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-1 ${
                                    isDashboardActive
                                        ? 'bg-[#eef4ff] font-semibold text-[#1e40af] group-data-[collapsible=icon]:bg-transparent dark:bg-blue-950/60 dark:text-blue-300'
                                        : 'font-medium text-slate-600 hover:bg-slate-100 group-data-[collapsible=icon]:hover:bg-transparent dark:text-slate-300 dark:hover:bg-slate-800'
                                }`}
                            >
                                <span
                                    className={`flex size-9 shrink-0 items-center justify-center rounded-xl transition ${
                                        isDashboardActive
                                            ? 'bg-[#1e40af] text-white shadow-sm'
                                            : 'border border-slate-200 bg-slate-50/70 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                    }`}
                                >
                                    <LayoutGrid className="size-4" />
                                </span>
                                <span className="truncate group-data-[collapsible=icon]:hidden">
                                    Dashboard
                                </span>
                            </Link>
                        </TooltipTrigger>
                        {isCollapsed && (
                            <TooltipContent side="right">
                                Dashboard
                            </TooltipContent>
                        )}
                    </Tooltip>

                    {/* 2. Profil */}
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Link
                                href={profil.index()}
                                className={`flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm transition group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-1 ${
                                    isProfilActive
                                        ? 'bg-[#eef4ff] font-semibold text-[#1e40af] group-data-[collapsible=icon]:bg-transparent dark:bg-blue-950/60 dark:text-blue-300'
                                        : 'font-medium text-slate-600 hover:bg-slate-100 group-data-[collapsible=icon]:hover:bg-transparent dark:text-slate-300 dark:hover:bg-slate-800'
                                }`}
                            >
                                <span
                                    className={`flex size-9 shrink-0 items-center justify-center rounded-xl transition ${
                                        isProfilActive
                                            ? 'bg-[#1e40af] text-white shadow-sm'
                                            : 'border border-slate-200 bg-slate-50/70 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                    }`}
                                >
                                    <UserIcon className="size-4" />
                                </span>
                                <span className="truncate group-data-[collapsible=icon]:hidden">
                                    Profil
                                </span>
                            </Link>
                        </TooltipTrigger>
                        {isCollapsed && (
                            <TooltipContent side="right">Profil</TooltipContent>
                        )}
                    </Tooltip>

                    {/* 3. Jadwal Pelajaran (Semua kecuali Koordinator murni) */}
                    {!isCoordinator && (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Link
                                    href={jadwalHref}
                                    className={`flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm transition group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-1 ${
                                        isJadwalActive
                                            ? 'bg-[#eef4ff] font-semibold text-[#1e40af] group-data-[collapsible=icon]:bg-transparent dark:bg-blue-950/60 dark:text-blue-300'
                                            : 'font-medium text-slate-600 hover:bg-slate-100 group-data-[collapsible=icon]:hover:bg-transparent dark:text-slate-300 dark:hover:bg-slate-800'
                                    }`}
                                >
                                    <span
                                        className={`flex size-9 shrink-0 items-center justify-center rounded-xl transition ${
                                            isJadwalActive
                                                ? 'bg-[#1e40af] text-white shadow-sm'
                                                : 'border border-slate-200 bg-slate-50/70 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                        }`}
                                    >
                                        <CalendarDays className="size-4" />
                                    </span>
                                    <span className="truncate group-data-[collapsible=icon]:hidden">
                                        Jadwal Pelajaran
                                    </span>
                                </Link>
                            </TooltipTrigger>
                            {isCollapsed && (
                                <TooltipContent side="right">
                                    Jadwal Pelajaran
                                </TooltipContent>
                            )}
                        </Tooltip>
                    )}

                    {/* 4. Absensi Barcode (Guru selain Pengelola Jadwal murni, serta seluruh Siswa) */}
                    {!isScheduleManager && (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Link
                                    href={attendanceHref}
                                    className={`flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm transition group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-1 ${
                                        isAttendanceActive
                                            ? 'bg-[#eef4ff] font-semibold text-[#1e40af] group-data-[collapsible=icon]:bg-transparent dark:bg-blue-950/60 dark:text-blue-300'
                                            : 'font-medium text-slate-600 hover:bg-slate-100 group-data-[collapsible=icon]:hover:bg-transparent dark:text-slate-300 dark:hover:bg-slate-800'
                                    }`}
                                >
                                    <span
                                        className={`flex size-9 shrink-0 items-center justify-center rounded-xl transition ${
                                            isAttendanceActive
                                                ? 'bg-[#1e40af] text-white shadow-sm'
                                                : 'border border-slate-200 bg-slate-50/70 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                        }`}
                                    >
                                        <ScanBarcode className="size-4" />
                                    </span>
                                    <span className="truncate group-data-[collapsible=icon]:hidden">
                                        {isTeacher
                                            ? 'Scan & Absensi'
                                            : 'Barcode & Absensi'}
                                    </span>
                                </Link>
                            </TooltipTrigger>
                            {isCollapsed && (
                                <TooltipContent side="right">
                                    {isTeacher
                                        ? 'Scan & Absensi'
                                        : 'Barcode & Absensi'}
                                </TooltipContent>
                            )}
                        </Tooltip>
                    )}

                    {/* 5. Rekap Absensi Semester (Koordinator Absensi & Wali Kelas) */}
                    {canRecap && (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Link
                                    href={teacherAttendance.recap()}
                                    className={`flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm transition group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-1 ${
                                        isRecapActive
                                            ? 'bg-[#eef4ff] font-semibold text-[#1e40af] group-data-[collapsible=icon]:bg-transparent dark:bg-blue-950/60 dark:text-blue-300'
                                            : 'font-medium text-slate-600 hover:bg-slate-100 group-data-[collapsible=icon]:hover:bg-transparent dark:text-slate-300 dark:hover:bg-slate-800'
                                    }`}
                                >
                                    <span
                                        className={`flex size-9 shrink-0 items-center justify-center rounded-xl transition ${
                                            isRecapActive
                                                ? 'bg-[#1e40af] text-white shadow-sm'
                                                : 'border border-slate-200 bg-slate-50/70 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                        }`}
                                    >
                                        <FileSpreadsheet className="size-4" />
                                    </span>
                                    <span className="truncate group-data-[collapsible=icon]:hidden">
                                        Rekap Absensi
                                    </span>
                                </Link>
                            </TooltipTrigger>
                            {isCollapsed && (
                                <TooltipContent side="right">
                                    Rekap Absensi
                                </TooltipContent>
                            )}
                        </Tooltip>
                    )}

                    {/* 5. Kelola Akun (Khusus Pengelola Jadwal / Admin) */}
                    {isScheduleManager && (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Link
                                    href={teacherAccounts.index()}
                                    className={`flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm transition group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-1 ${
                                        isAccountsActive
                                            ? 'bg-[#eef4ff] font-semibold text-[#1e40af] group-data-[collapsible=icon]:bg-transparent dark:bg-blue-950/60 dark:text-blue-300'
                                            : 'font-medium text-slate-600 hover:bg-slate-100 group-data-[collapsible=icon]:hover:bg-transparent dark:text-slate-300 dark:hover:bg-slate-800'
                                    }`}
                                >
                                    <span
                                        className={`flex size-9 shrink-0 items-center justify-center rounded-xl transition ${
                                            isAccountsActive
                                                ? 'bg-[#1e40af] text-white shadow-sm'
                                                : 'border border-slate-200 bg-slate-50/70 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                        }`}
                                    >
                                        <UserCog className="size-4" />
                                    </span>
                                    <span className="truncate group-data-[collapsible=icon]:hidden">
                                        Kelola Akun
                                    </span>
                                </Link>
                            </TooltipTrigger>
                            {isCollapsed && (
                                <TooltipContent side="right">
                                    Kelola Akun
                                </TooltipContent>
                            )}
                        </Tooltip>
                    )}

                    {/* Divider + Keluar */}
                    <div className="my-3 border-t border-slate-100 pt-3 dark:border-slate-800">
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-sm font-medium text-rose-600 transition group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-1 hover:bg-rose-50 group-data-[collapsible=icon]:hover:bg-transparent dark:text-rose-400 dark:hover:bg-rose-950/40"
                                >
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-400">
                                        <LogOut className="size-4" />
                                    </span>
                                    <span className="truncate group-data-[collapsible=icon]:hidden">
                                        Keluar
                                    </span>
                                </button>
                            </TooltipTrigger>
                            {isCollapsed && (
                                <TooltipContent side="right">
                                    Keluar
                                </TooltipContent>
                            )}
                        </Tooltip>
                    </div>
                </nav>
            </SidebarContent>
        </Sidebar>
    );
}

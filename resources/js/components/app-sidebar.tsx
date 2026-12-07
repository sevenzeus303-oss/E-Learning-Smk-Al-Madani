import { Link, router, usePage } from '@inertiajs/react';
import {
    CalendarDays,
    ChevronDown,
    ClipboardCheck,
    FileQuestion,
    FileText,
    LayoutGrid,
    LogOut,
    User as UserIcon,
    UserCog,
} from 'lucide-react';
import { useState } from 'react';
import AppLogo from '@/components/app-logo';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import studentClassrooms from '@/routes/student/classrooms';
import studentQuizzes from '@/routes/student/quizzes';
import teacherAccounts from '@/routes/teacher/accounts';
import teacherAssignments from '@/routes/teacher/assignments';
import teacherClassrooms from '@/routes/teacher/classrooms';
import teacherAttendance from '@/routes/teacher/attendance';
import teacherQuizzes from '@/routes/teacher/quizzes';

export function AppSidebar() {
    const page = usePage();
    const { auth } = page.props;
    const currentUrl = page.url;
    const isTeacher = auth.user?.role === 'teacher';
    const isCoordinator =
        isTeacher && Boolean(auth.user?.is_attendance_coordinator);
    const isScheduleManager =
        isTeacher && Boolean(auth.user?.is_schedule_manager);
    const { state } = useSidebar();
    const isCollapsed = state === 'collapsed';

    const jadwalHref = isTeacher
        ? teacherClassrooms.index.url()
        : studentClassrooms.index.url();
    const kuisHref = isTeacher
        ? teacherQuizzes.index.url()
        : studentQuizzes.index.url();

    const isDashboardActive = currentUrl.startsWith('/dashboard');
    const isProfilActive =
        currentUrl.startsWith('/profil') || currentUrl.startsWith('/settings');
    const isAccountsActive = currentUrl.startsWith('/teacher/accounts');
    const isScheduleActive = currentUrl.startsWith('/teacher/classrooms');
    const isClassroomsActive =
        currentUrl.startsWith('/teacher/classrooms') ||
        currentUrl.startsWith('/student/classrooms');
    const isAssignmentsActive = currentUrl.startsWith('/teacher/assignments');
    const isAttendanceActive = currentUrl.startsWith('/teacher/attendance');
    const isKuisActive =
        currentUrl.startsWith('/student/quizzes') ||
        currentUrl.startsWith('/teacher/quizzes');
    const isJadwalSubActive =
        !isKuisActive &&
        (currentUrl.startsWith('/student/classrooms') ||
            currentUrl.startsWith('/student/attendance') ||
            currentUrl.startsWith('/student/assignments') ||
            currentUrl.startsWith('/student/materials') ||
            currentUrl.startsWith('/teacher/classrooms') ||
            currentUrl.startsWith('/teacher/attendance') ||
            currentUrl.startsWith('/teacher/assignments') ||
            currentUrl.startsWith('/teacher/materials'));
    const isJadwalGroupActive = isJadwalSubActive || isKuisActive;

    const [jadwalOpen, setJadwalOpen] = useState<boolean>(true);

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

                    {/* 3. Jadwal Mapel */}
                    {isScheduleManager ? (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Link
                                    href={jadwalHref}
                                    className={`flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm transition group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-1 ${
                                        isScheduleActive
                                            ? 'bg-[#eef4ff] font-semibold text-[#1e40af] group-data-[collapsible=icon]:bg-transparent dark:bg-blue-950/60 dark:text-blue-300'
                                            : 'font-medium text-slate-600 hover:bg-slate-100 group-data-[collapsible=icon]:hover:bg-transparent dark:text-slate-300 dark:hover:bg-slate-800'
                                    }`}
                                >
                                    <span
                                        className={`flex size-9 shrink-0 items-center justify-center rounded-xl transition ${
                                            isScheduleActive
                                                ? 'bg-[#1e40af] text-white shadow-sm'
                                                : 'border border-slate-200 bg-slate-50/70 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                        }`}
                                    >
                                        <CalendarDays className="size-4" />
                                    </span>
                                    <span className="truncate group-data-[collapsible=icon]:hidden">
                                        Jadwal Mata Pelajaran
                                    </span>
                                </Link>
                            </TooltipTrigger>
                            {isCollapsed && (
                                <TooltipContent side="right">
                                    Jadwal Mata Pelajaran
                                </TooltipContent>
                            )}
                        </Tooltip>
                    ) : isCoordinator ? (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Link
                                    href={teacherAttendance.index()}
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
                                        <ClipboardCheck className="size-4" />
                                    </span>
                                    <span className="truncate group-data-[collapsible=icon]:hidden">
                                        Absensi Siswa
                                    </span>
                                </Link>
                            </TooltipTrigger>
                            {isCollapsed && (
                                <TooltipContent side="right">
                                    Absensi Siswa
                                </TooltipContent>
                            )}
                        </Tooltip>
                    ) : isCollapsed ? (
                        <DropdownMenu>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <DropdownMenuTrigger asChild>
                                        <button
                                            type="button"
                                            className="flex w-full items-center justify-center p-1"
                                        >
                                            <span
                                                className={`flex size-9 shrink-0 items-center justify-center rounded-xl transition ${
                                                    isJadwalGroupActive
                                                        ? 'bg-[#1e40af] text-white shadow-sm'
                                                        : 'border border-slate-200 bg-slate-50/70 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                                }`}
                                            >
                                                <CalendarDays className="size-4" />
                                            </span>
                                        </button>
                                    </DropdownMenuTrigger>
                                </TooltipTrigger>
                                <TooltipContent side="right">
                                    Jadwal Mapel
                                </TooltipContent>
                            </Tooltip>
                            <DropdownMenuContent
                                side="right"
                                align="start"
                                className="w-52"
                            >
                                <DropdownMenuLabel className="text-xs text-slate-400">
                                    Jadwal Mapel
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem asChild>
                                    <Link
                                        href={jadwalHref}
                                        className="cursor-pointer"
                                    >
                                        <CalendarDays className="mr-2 size-4 text-[#1e40af]" />
                                        Jadwal Mata Pelajaran
                                    </Link>
                                </DropdownMenuItem>
                                {isTeacher && !isScheduleManager && (
                                    <DropdownMenuItem asChild>
                                        <Link
                                            href={teacherAssignments.index()}
                                            className="cursor-pointer"
                                        >
                                            <FileText className="mr-2 size-4 text-amber-600" />
                                            Tugas
                                        </Link>
                                    </DropdownMenuItem>
                                )}
                                {!isCoordinator && !isScheduleManager && (
                                    <DropdownMenuItem asChild>
                                        <Link
                                            href={kuisHref}
                                            className="cursor-pointer"
                                        >
                                            <FileQuestion className="mr-2 size-4 text-emerald-600" />
                                            Kuis
                                        </Link>
                                    </DropdownMenuItem>
                                )}
                                {isTeacher && !isScheduleManager && (
                                    <DropdownMenuItem asChild>
                                        <Link
                                            href={teacherAttendance.index()}
                                            className="cursor-pointer"
                                        >
                                            <ClipboardCheck className="mr-2 size-4 text-sky-600" />
                                            Absensi Siswa
                                        </Link>
                                    </DropdownMenuItem>
                                )}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    ) : (
                        <div>
                            <button
                                type="button"
                                onClick={() => setJadwalOpen((v) => !v)}
                                className={`flex w-full items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-sm transition ${
                                    isJadwalGroupActive
                                        ? 'bg-[#eef4ff] font-semibold text-[#1e40af] dark:bg-blue-950/60 dark:text-blue-300'
                                        : 'font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                                }`}
                            >
                                <span className="flex items-center gap-3 truncate">
                                    <span
                                        className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${
                                            isJadwalGroupActive
                                                ? 'bg-[#1e40af] text-white shadow-sm'
                                                : 'border border-slate-200 bg-slate-50/70 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                        }`}
                                    >
                                        <CalendarDays className="size-4" />
                                    </span>
                                    <span className="truncate text-left leading-tight">
                                        Jadwal Mapel
                                    </span>
                                </span>
                                <ChevronDown
                                    className={`size-4 shrink-0 text-slate-400 transition-transform ${
                                        jadwalOpen ? 'rotate-180' : ''
                                    }`}
                                />
                            </button>

                            {jadwalOpen && (
                                <div className="mt-1.5 ml-7 space-y-1 border-l border-slate-200 pl-4 dark:border-slate-700">
                                    <Link
                                        href={jadwalHref}
                                        className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[13px] transition ${
                                            isClassroomsActive
                                                ? 'font-semibold text-[#1e40af] dark:text-blue-400'
                                                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                                        }`}
                                    >
                                        <span
                                            className={`size-1.5 rounded-full ${
                                                isClassroomsActive
                                                    ? 'bg-[#1e40af]'
                                                    : 'bg-slate-300'
                                            }`}
                                        />
                                        <span>Jadwal Mata Pelajaran</span>
                                    </Link>
                                    {isTeacher && !isScheduleManager && (
                                        <Link
                                            href={teacherAssignments.index()}
                                            className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[13px] transition ${
                                                isAssignmentsActive
                                                    ? 'font-semibold text-[#1e40af] dark:text-blue-400'
                                                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                                            }`}
                                        >
                                            <span
                                                className={`size-1.5 rounded-full ${
                                                    isAssignmentsActive
                                                        ? 'bg-[#1e40af]'
                                                        : 'bg-slate-300'
                                                }`}
                                            />
                                            <span>Tugas</span>
                                        </Link>
                                    )}
                                    {!isCoordinator && !isScheduleManager && (
                                        <Link
                                            href={kuisHref}
                                            className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[13px] transition ${
                                                isKuisActive
                                                    ? 'font-semibold text-[#1e40af] dark:text-blue-400'
                                                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                                            }`}
                                        >
                                            <span
                                                className={`size-1.5 rounded-full ${
                                                    isKuisActive
                                                        ? 'bg-[#1e40af]'
                                                        : 'bg-slate-300'
                                                }`}
                                            />
                                            <span>Kuis</span>
                                        </Link>
                                    )}
                                    {isTeacher && !isScheduleManager && (
                                        <Link
                                            href={teacherAttendance.index()}
                                            className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[13px] transition ${
                                                currentUrl.startsWith(
                                                    '/teacher/attendance',
                                                )
                                                    ? 'font-semibold text-[#1e40af] dark:text-blue-400'
                                                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                                            }`}
                                        >
                                            <span
                                                className={`size-1.5 rounded-full ${
                                                    currentUrl.startsWith(
                                                        '/teacher/attendance',
                                                    )
                                                        ? 'bg-[#1e40af]'
                                                        : 'bg-slate-300'
                                                }`}
                                            />
                                            <span>Absensi Siswa</span>
                                        </Link>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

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

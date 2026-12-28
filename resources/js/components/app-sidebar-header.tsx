import { Link, router, usePage } from '@inertiajs/react';
import { ChevronDown, LogOut, Moon, Sun, User as UserIcon } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useAppearance } from '@/hooks/use-appearance';
import { useInitials } from '@/hooks/use-initials';
import { getValidIdentityNumber } from '@/lib/identity';
import { logout } from '@/routes';
import profil from '@/routes/profil';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

export function AppSidebarHeader(_props: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    const { auth } = usePage().props;
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const getInitials = useInitials();

    const user = auth.user;
    const isTeacher = user?.role === 'teacher';
    const idLabel = isTeacher ? 'NUPTK' : 'NIS';
    const validIdentity = getValidIdentityNumber(
        user?.role,
        user?.identity_number,
    );

    const toggleTheme = () => {
        updateAppearance(resolvedAppearance === 'dark' ? 'light' : 'dark');
    };

    return (
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-3">
                <SidebarTrigger className="size-9 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300" />
                <div className="leading-tight">
                    <div className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                        {isTeacher
                            ? 'Portal Akademik Guru'
                            : 'Portal Akademik Siswa'}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs font-bold text-slate-800 sm:text-sm dark:text-white">
                        <span className="size-2 rounded-full bg-emerald-500" />
                        <span>SMKS Al-Madani</span>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-3">
                <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label="Toggle theme"
                    className="flex size-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                    {resolvedAppearance === 'dark' ? (
                        <Sun className="size-4" />
                    ) : (
                        <Moon className="size-4" />
                    )}
                </button>

                {user && (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button
                                type="button"
                                className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50/80 py-1 pr-2.5 pl-4 text-left transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                            >
                                <div className="hidden leading-tight sm:block">
                                    <div className="text-xs font-bold text-slate-800 uppercase dark:text-white">
                                        {user.name}
                                    </div>
                                    {validIdentity && (
                                        <div className="text-right text-[10px] font-medium text-slate-400">
                                            {idLabel} {validIdentity}
                                        </div>
                                    )}
                                </div>
                                <div className="flex size-8 items-center justify-center rounded-lg bg-[#1e40af] text-xs font-bold text-white">
                                    {getInitials(user.name)}
                                </div>
                                <ChevronDown className="size-3.5 text-slate-400" />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-52">
                            <DropdownMenuItem asChild>
                                <Link
                                    href={profil.index()}
                                    className="cursor-pointer"
                                >
                                    <UserIcon className="mr-2 size-4" />
                                    Profil & Password
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                onClick={() => router.post(logout.url())}
                                className="cursor-pointer text-rose-600 focus:text-rose-600"
                            >
                                <LogOut className="mr-2 size-4" />
                                Keluar
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}
            </div>
        </header>
    );
}

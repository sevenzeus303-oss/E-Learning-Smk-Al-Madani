import { usePage } from '@inertiajs/react';
import { GraduationCap } from 'lucide-react';

export default function AppLogo() {
    const { auth } = usePage().props;
    const isTeacher = auth.user?.role === 'teacher';

    return (
        <>
            <div className="flex aspect-square size-9 shrink-0 items-center justify-center rounded-xl bg-[#1e40af] text-white shadow-xs">
                <GraduationCap className="size-5" />
            </div>
            <div className="ml-1.5 grid flex-1 text-left group-data-[collapsible=icon]:hidden">
                <span className="truncate text-base leading-tight font-extrabold tracking-tight text-[#1e3a8a] dark:text-white">
                    MyMadani
                </span>
                <span className="truncate text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                    {isTeacher ? 'Portal Guru' : 'Portal Siswa'}
                </span>
            </div>
        </>
    );
}

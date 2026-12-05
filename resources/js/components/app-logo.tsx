import { usePage } from '@inertiajs/react';

export default function AppLogo() {
    const { auth } = usePage().props;
    const isTeacher = auth.user?.role === 'teacher';

    return (
        <>
            <img
                src="/logo-smk-al-madani.png"
                alt="Logo SMK Al-Madani"
                className="aspect-square size-9 shrink-0 object-contain"
            />
            <div className="ml-1.5 grid flex-1 text-left group-data-[collapsible=icon]:hidden">
                <span className="truncate text-base leading-tight font-extrabold tracking-tight text-[#1e3a8a] dark:text-white">
                    E-Learning SMK Al-Madani
                </span>
                <span className="truncate text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                    {isTeacher ? 'Portal Guru' : 'Portal Siswa'}
                </span>
            </div>
        </>
    );
}

import { Link } from '@inertiajs/react';
import { Award, GraduationCap } from 'lucide-react';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const todayFormatted = new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    }).format(new Date());

    return (
        <div className="relative flex min-h-svh items-center justify-center overflow-hidden bg-gradient-to-br from-[#1e1b4b] via-[#283a5a] to-[#1d4ed8] px-4 py-10">
            {/* Decorative translucent background circles */}
            <div className="pointer-events-none absolute -top-20 -left-20 size-72 rounded-full bg-white/10" />
            <div className="pointer-events-none absolute right-[-60px] bottom-14 size-52 rounded-full bg-white/10" />
            <div className="pointer-events-none absolute top-[40%] left-[10%] size-32 rounded-full bg-[#47b2e4]/15" />

            <div className="relative z-10 flex w-full max-w-5xl flex-col items-center justify-center gap-10 lg:flex-row lg:gap-14">
                {/* Left Branding Panel (MyBest login style) */}
                <div className="hidden max-w-sm flex-col text-white lg:flex lg:animate-[float-up-down_3s_ease-in-out_infinite_alternate-reverse]">
                    <Link
                        href={home()}
                        className="mb-6 inline-flex items-center gap-3"
                    >
                        <div className="flex size-16 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
                            <GraduationCap className="size-9 text-[#47b2e4]" />
                        </div>
                        <div className="flex size-16 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
                            <Award className="size-9 text-amber-300" />
                        </div>
                    </Link>

                    <h2 className="mb-2 text-5xl font-bold tracking-tight">
                        Absensi SMKS Al-Madani
                    </h2>
                    <p className="text-lg leading-snug font-semibold text-white/90">
                        Sistem Presensi Barcode Resmi
                        <br />
                        SMKS Al-Madani
                    </p>
                    <p className="mt-3 text-sm text-white/70">
                        {todayFormatted}
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2">
                        <span className="rounded-full border border-white/30 bg-white/10 px-3 py-1 text-xs font-medium">
                            📷 Scan Barcode NIS
                        </span>
                        <span className="rounded-full border border-white/30 bg-white/10 px-3 py-1 text-xs font-medium">
                            📅 Jadwal Terpadu
                        </span>
                        <span className="rounded-full border border-white/30 bg-white/10 px-3 py-1 text-xs font-medium">
                            📊 Rekap Kehadiran
                        </span>
                    </div>
                </div>

                {/* Right Glass Form Card */}
                <div className="w-full max-w-md rounded-3xl bg-white/97 p-7 text-slate-800 shadow-2xl backdrop-blur-md sm:p-8 dark:bg-slate-900/95 dark:text-slate-100">
                    <div className="mb-6 flex flex-col items-center text-center">
                        <Link
                            href={home()}
                            className="mb-3 flex items-center gap-2"
                        >
                            <img
                                src="/logo-smk-al-madani.png"
                                alt="Logo SMKS Al-Madani"
                                className="size-16 object-contain drop-shadow-sm"
                            />
                        </Link>
                        <span className="text-xs font-bold tracking-wider text-[#47b2e4] uppercase">
                            SMKS Al-Madani
                        </span>
                        <h1 className="mt-1 text-xl font-bold text-[#37517e] dark:text-white">
                            {title}
                        </h1>
                        {description && (
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                {description}
                            </p>
                        )}
                    </div>

                    {children}

                    <p className="mt-6 text-center text-xs text-slate-400">
                        © {new Date().getFullYear()} SMKS Al-Madani
                    </p>
                </div>
            </div>
        </div>
    );
}

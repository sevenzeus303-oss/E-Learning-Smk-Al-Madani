import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowUp,
    Award,
    BookmarkCheck,
    BookOpen,
    ChevronRight,
    ClipboardCheck,
    Globe,
    GraduationCap,
    Instagram,
    Menu,
    Monitor,
    Share2,
    ShieldCheck,
    X,
    Youtube,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { dashboard, login, register } from '@/routes';

const APPLICATION_SKILLS = [
    'Presensi & Rekapitulasi Kehadiran',
    'Materi, Modul, Silabus & Lampiran Soal',
    'Tugas Pertemuan (Form Tugas Guru)',
    'Pengumpulan Tugas Online (File, Teks & Link)',
    'Penilaian & Feedback Langsung Guru',
    'Manajemen Kelas & Kode Gabung Siswa',
];

const INSTITUTION_BADGES = [
    { icon: GraduationCap, label: 'SMK Al-Madani' },
    { icon: Award, label: 'Terakreditasi' },
    { icon: BookOpen, label: 'Kurikulum Merdeka' },
    { icon: Monitor, label: 'Kelas Digital' },
    { icon: ClipboardCheck, label: 'Presensi Online' },
    { icon: ShieldCheck, label: 'SMK Bisa-Hebat' },
];

export default function Welcome() {
    const { auth } = usePage().props;
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        const onScroll = () => {
            setScrolled(window.scrollY > 40);
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    return (
        <>
            <Head title="E-Learning | SMK Al-Madani" />

            <div className="min-h-screen scroll-smooth bg-white font-sans text-[#444444]">
                {/* ======= Fixed Header (Arsha / elearning.bsi.ac.id style) ======= */}
                <header
                    className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
                        scrolled
                            ? 'bg-[#283a5a]/92 py-3 shadow-md backdrop-blur-sm'
                            : 'bg-transparent py-4'
                    }`}
                >
                    <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6">
                        <a
                            href="#hero"
                            className="flex items-center gap-2.5 text-white"
                        >
                            <div className="flex size-9 items-center justify-center rounded-lg bg-[#47b2e4] text-white shadow-sm">
                                <GraduationCap className="size-5" />
                            </div>
                            <span className="text-lg font-bold tracking-[1.5px] uppercase sm:text-xl">
                                SMK AL-MADANI
                            </span>
                        </a>

                        {/* Desktop Nav */}
                        <nav className="hidden items-center gap-7 md:flex">
                            <a
                                href="#hero"
                                className="text-[15px] font-medium text-[#47b2e4] transition hover:text-[#47b2e4]"
                            >
                                Home
                            </a>
                            <a
                                href="#skills"
                                className="text-[15px] font-medium text-white transition hover:text-[#47b2e4]"
                            >
                                Fitur
                            </a>

                            {auth.user ? (
                                <Link
                                    href={dashboard()}
                                    className="ml-2 rounded-full border-2 border-[#47b2e4] px-5 py-1.5 text-sm font-semibold text-white transition hover:bg-[#31a9e1]"
                                >
                                    Dashboard
                                </Link>
                            ) : (
                                <div className="ml-2 flex items-center gap-2.5">
                                    <Link
                                        href={register()}
                                        className="text-[15px] font-medium text-white/90 transition hover:text-[#47b2e4]"
                                    >
                                        Daftar
                                    </Link>
                                    <Link
                                        href={login()}
                                        className="rounded-full border-2 border-[#47b2e4] px-5 py-1.5 text-sm font-semibold text-white transition hover:bg-[#31a9e1]"
                                    >
                                        Masuk
                                    </Link>
                                </div>
                            )}
                        </nav>

                        {/* Mobile Menu Toggle */}
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen((v) => !v)}
                            className="text-white md:hidden"
                            aria-label="Toggle Menu"
                        >
                            {mobileMenuOpen ? (
                                <X className="size-7" />
                            ) : (
                                <Menu className="size-7" />
                            )}
                        </button>
                    </div>

                    {/* Mobile Drawer */}
                    {mobileMenuOpen && (
                        <div className="mx-4 mt-3 rounded-xl bg-white p-4 shadow-xl md:hidden">
                            <div className="flex flex-col space-y-3 text-[15px] font-medium text-[#37517e]">
                                <a
                                    href="#hero"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="hover:text-[#47b2e4]"
                                >
                                    Home
                                </a>
                                <a
                                    href="#skills"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="hover:text-[#47b2e4]"
                                >
                                    Fitur
                                </a>
                                <div className="flex gap-2 pt-2">
                                    {auth.user ? (
                                        <Link
                                            href={dashboard()}
                                            className="w-full rounded-full bg-[#47b2e4] py-2 text-center text-sm font-semibold text-white"
                                        >
                                            Dashboard
                                        </Link>
                                    ) : (
                                        <>
                                            <Link
                                                href={login()}
                                                className="flex-1 rounded-full bg-[#47b2e4] py-2 text-center text-sm font-semibold text-white"
                                            >
                                                Masuk
                                            </Link>
                                            <Link
                                                href={register()}
                                                className="flex-1 rounded-full border-2 border-[#47b2e4] py-2 text-center text-sm font-semibold text-[#37517e]"
                                            >
                                                Daftar
                                            </Link>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </header>

                {/* ======= Hero Section (#hero — #37517e navy + floating illustration) ======= */}
                <section
                    id="hero"
                    className="flex min-h-[82vh] items-center bg-[#37517e] pt-24 pb-16"
                >
                    <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
                        <div className="order-2 flex flex-col justify-center text-center lg:order-1 lg:col-span-6 lg:text-left">
                            <h1 className="text-4xl leading-tight font-bold text-white sm:text-[48px] sm:leading-[56px]">
                                MyMadani
                            </h1>
                            <h2 className="mt-3 mb-9 text-lg leading-relaxed font-normal text-white/65 sm:text-[23px] sm:leading-[32px]">
                                Selamat datang di pembelajaran e-Learning SMK
                                Al-Madani
                            </h2>

                            <div className="flex flex-wrap items-center justify-center gap-4 lg:justify-start">
                                {auth.user ? (
                                    <Link
                                        href={dashboard()}
                                        className="inline-block rounded-full bg-[#47b2e4] px-8 py-3 text-base font-medium tracking-wide text-white shadow-md transition hover:bg-[#209dd8]"
                                    >
                                        Buka Dashboard
                                    </Link>
                                ) : (
                                    <>
                                        <Link
                                            href={login()}
                                            className="inline-block rounded-full bg-[#47b2e4] px-8 py-3 text-base font-medium tracking-wide text-white shadow-md transition hover:bg-[#209dd8]"
                                        >
                                            Masuk
                                        </Link>
                                        <Link
                                            href={register()}
                                            className="inline-block rounded-full border-2 border-white/40 px-7 py-2.5 text-base font-medium text-white transition hover:border-[#47b2e4] hover:text-[#47b2e4]"
                                        >
                                            Daftar Akun
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Animated Floating E-Learning SVG Illustration */}
                        <div className="order-1 flex justify-center lg:order-2 lg:col-span-6">
                            <HeroIllustration />
                        </div>
                    </div>
                </section>

                <main>
                    {/* ======= Clients / Institutional Badges Bar (#clients section-bg) ======= */}
                    <section className="bg-[#f3f5fa] py-5">
                        <div className="mx-auto max-w-6xl px-4 sm:px-6">
                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                                {INSTITUTION_BADGES.map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <div
                                            key={item.label}
                                            className="group flex items-center justify-center gap-2 py-2 text-slate-500 grayscale transition duration-300 hover:scale-105 hover:text-[#37517e] hover:grayscale-0"
                                        >
                                            <Icon className="size-5 text-[#47b2e4]" />
                                            <span className="text-xs font-bold tracking-wide uppercase sm:text-[13px]">
                                                {item.label}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </section>

                    {/* ======= Skills / Fitur Aplikasi Section (#skills) ======= */}
                    <section
                        id="skills"
                        className="scroll-mt-16 py-16 sm:py-20"
                    >
                        <div className="mx-auto max-w-6xl px-4 sm:px-6">
                            <div className="grid items-center gap-10 lg:grid-cols-12">
                                <div className="flex justify-center lg:col-span-6">
                                    <FeaturesIllustration />
                                </div>

                                <div className="lg:col-span-6">
                                    <h3 className="text-[28px] leading-tight font-bold text-[#37517e] sm:text-[32px]">
                                        Fitur Aplikasi E-Learning SMK Al-Madani
                                    </h3>
                                    <p className="mt-2 mb-6 text-[15px] text-[#5e5e5e] italic">
                                        Pembelajaran daring terintegrasi untuk
                                        Guru dan Siswa SMK Al-Madani
                                    </p>

                                    <div className="space-y-4">
                                        {APPLICATION_SKILLS.map((skill) => (
                                            <div key={skill}>
                                                <div className="mb-1.5 flex items-center justify-between text-xs font-semibold tracking-wide text-[#37517e] uppercase">
                                                    <span>{skill}</span>
                                                    <BookmarkCheck className="size-4 shrink-0 text-[#37517e]" />
                                                </div>
                                                <div className="h-[10px] w-full bg-[#e8edf5]">
                                                    <div className="h-[10px] w-full bg-[#4668a2] transition-all duration-700" />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* ======= CTA Band (#cta) ======= */}
                    <section className="bg-gradient-to-r from-[#283a5a] to-[#37517e] py-16 text-white">
                        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 text-center sm:px-6 lg:flex-row lg:text-left">
                            <div className="max-w-2xl">
                                <h3 className="text-2xl font-bold sm:text-[28px]">
                                    Akses Ruang Kelas, Presensi & Tugas Sekarang
                                </h3>
                                <p className="mt-2 text-sm leading-relaxed text-white/85 sm:text-[15px]">
                                    Guru dapat membuka sesi absensi dan membuat
                                    form tugas untuk kelasnya, sementara siswa
                                    dapat langsung melakukan absensi mandiri dan
                                    mengirimkan tugas tepat waktu.
                                </p>
                            </div>
                            <div className="shrink-0">
                                <Link
                                    href={auth.user ? dashboard() : login()}
                                    className="inline-block rounded-full border-2 border-white px-9 py-3 text-[15px] font-medium tracking-wide text-white transition hover:border-[#47b2e4] hover:bg-[#47b2e4]"
                                >
                                    {auth.user
                                        ? 'Masuk ke Dashboard'
                                        : 'Masuk Portal E-Learning'}
                                </Link>
                            </div>
                        </div>
                    </section>
                </main>

                {/* ======= Footer (#footer — Arsha 4-col white top + #37517e bottom bar) ======= */}
                <footer className="bg-[#37517e] text-sm">
                    <div className="bg-[#f3f5fa] py-6" />

                    <div className="bg-white py-14 text-[#5e5e5e]">
                        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
                            <div>
                                <div className="flex items-center gap-2 text-xl font-bold text-[#37517e] uppercase">
                                    <GraduationCap className="size-6 text-[#47b2e4]" />
                                    <span>SMK Al-Madani</span>
                                </div>
                                <p className="mt-4 leading-6">
                                    Kampus SMK Al-Madani
                                    <br />
                                    Pusat Pembelajaran Daring
                                    <br />
                                    <br />
                                    <strong>Phone:</strong> (021) 800-1234
                                    <br />
                                    <strong>Hotline:</strong> 0812-8000-4567
                                    <br />
                                    <strong>Email:</strong>{' '}
                                    elearning@smkalmadani.sch.id
                                </p>
                            </div>

                            <div>
                                <h4 className="pb-3 text-base font-bold text-[#37517e]">
                                    Link Terkait
                                </h4>
                                <ul className="space-y-2.5 text-[#777777]">
                                    <li className="flex items-center">
                                        <ChevronRight className="mr-1 size-4 text-[#47b2e4]" />
                                        <a
                                            href="#hero"
                                            className="transition hover:text-[#47b2e4]"
                                        >
                                            Profil SMK Al-Madani
                                        </a>
                                    </li>
                                    <li className="flex items-center">
                                        <ChevronRight className="mr-1 size-4 text-[#47b2e4]" />
                                        <a
                                            href="#skills"
                                            className="transition hover:text-[#47b2e4]"
                                        >
                                            PPDB SMK Al-Madani
                                        </a>
                                    </li>
                                    <li className="flex items-center">
                                        <ChevronRight className="mr-1 size-4 text-[#47b2e4]" />
                                        <a
                                            href="#skills"
                                            className="transition hover:text-[#47b2e4]"
                                        >
                                            Perpustakaan Digital
                                        </a>
                                    </li>
                                    <li className="flex items-center">
                                        <ChevronRight className="mr-1 size-4 text-[#47b2e4]" />
                                        <a
                                            href="#hero"
                                            className="transition hover:text-[#47b2e4]"
                                        >
                                            Berita & Pengumuman
                                        </a>
                                    </li>
                                </ul>
                            </div>

                            <div>
                                <h4 className="pb-3 text-base font-bold text-[#37517e]">
                                    Layanan E-Learning
                                </h4>
                                <ul className="space-y-2.5 text-[#777777]">
                                    <li className="flex items-center">
                                        <ChevronRight className="mr-1 size-4 text-[#47b2e4]" />
                                        <Link
                                            href={
                                                auth.user
                                                    ? dashboard()
                                                    : login()
                                            }
                                            className="transition hover:text-[#47b2e4]"
                                        >
                                            Portal Guru & Siswa
                                        </Link>
                                    </li>
                                    <li className="flex items-center">
                                        <ChevronRight className="mr-1 size-4 text-[#47b2e4]" />
                                        <a
                                            href="#skills"
                                            className="transition hover:text-[#47b2e4]"
                                        >
                                            Presensi Kehadiran
                                        </a>
                                    </li>
                                    <li className="flex items-center">
                                        <ChevronRight className="mr-1 size-4 text-[#47b2e4]" />
                                        <a
                                            href="#skills"
                                            className="transition hover:text-[#47b2e4]"
                                        >
                                            Ruang Tugas Pertemuan
                                        </a>
                                    </li>
                                    <li className="flex items-center">
                                        <ChevronRight className="mr-1 size-4 text-[#47b2e4]" />
                                        <Link
                                            href={
                                                auth.user
                                                    ? dashboard()
                                                    : register()
                                            }
                                            className="transition hover:text-[#47b2e4]"
                                        >
                                            Pendaftaran Akun
                                        </Link>
                                    </li>
                                </ul>
                            </div>

                            <div>
                                <h4 className="pb-3 text-base font-bold text-[#37517e]">
                                    Tentang Kami
                                </h4>
                                <p className="leading-6 text-[#777777]">
                                    Sistem Informasi Pembelajaran Online
                                    E-Learning MyMadani SMK Al-Madani.
                                </p>
                                <div className="mt-4 flex items-center gap-2">
                                    {[Globe, Instagram, Youtube, Share2].map(
                                        (SocialIcon, idx) => (
                                            <a
                                                key={idx}
                                                href="#hero"
                                                className="flex size-9 items-center justify-center rounded-full bg-[#47b2e4] text-white transition hover:bg-[#209dd8]"
                                                aria-label="Social link"
                                            >
                                                <SocialIcon className="size-4" />
                                            </a>
                                        ),
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-7 text-white sm:flex-row sm:px-6">
                        <div>
                            © {new Date().getFullYear()} Copyright{' '}
                            <strong>SMK Al-Madani</strong>. All Rights Reserved
                        </div>
                        <div className="text-[13px]">
                            Designed by{' '}
                            <a
                                href="#hero"
                                className="text-[#47b2e4] hover:text-[#73c5eb]"
                            >
                                Unit Teknologi Informasi SMK Al-Madani
                            </a>
                        </div>
                    </div>
                </footer>

                {/* Floating Back-to-top button */}
                {scrolled && (
                    <a
                        href="#hero"
                        aria-label="Kembali ke atas"
                        className="fixed right-4 bottom-4 z-40 flex size-10 items-center justify-center rounded-full bg-[#47b2e4] text-white shadow-lg transition hover:bg-[#209dd8]"
                    >
                        <ArrowUp className="size-5" />
                    </a>
                )}
            </div>
        </>
    );
}

function HeroIllustration() {
    return (
        <svg
            viewBox="0 0 540 420"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full max-w-[470px] drop-shadow-2xl lg:animate-[float-up-down_2.2s_ease-in-out_infinite_alternate-reverse]"
        >
            {/* Soft background glow circles */}
            <circle
                cx="280"
                cy="210"
                r="175"
                fill="#4668a2"
                fillOpacity="0.35"
            />
            <circle
                cx="280"
                cy="210"
                r="130"
                fill="#47b2e4"
                fillOpacity="0.16"
            />

            {/* Laptop Base & Screen */}
            <rect
                x="110"
                y="95"
                width="320"
                height="205"
                rx="16"
                fill="#1e2f4d"
                stroke="#73c5eb"
                strokeWidth="3"
            />
            <rect
                x="126"
                y="112"
                width="288"
                height="170"
                rx="8"
                fill="#f3f5fa"
            />

            {/* Top bar inside screen */}
            <rect
                x="126"
                y="112"
                width="288"
                height="30"
                rx="8"
                fill="#47b2e4"
            />
            <circle cx="144" cy="127" r="4.5" fill="#ffffff" />
            <circle cx="158" cy="127" r="4.5" fill="#e0f2fe" />
            <circle cx="172" cy="127" r="4.5" fill="#bae6fd" />
            <rect
                x="200"
                y="122"
                width="120"
                height="10"
                rx="5"
                fill="#ffffff"
                fillOpacity="0.85"
            />

            {/* Screen Left Card (Teacher Video / Class) */}
            <rect
                x="142"
                y="156"
                width="125"
                height="110"
                rx="8"
                fill="#ffffff"
            />
            <circle cx="204" cy="192" r="20" fill="#e7f5fb" />
            <circle cx="204" cy="186" r="8" fill="#37517e" />
            <path
                d="M188 208C191 199 217 199 220 208"
                stroke="#37517e"
                strokeWidth="5"
                strokeLinecap="round"
            />
            <rect
                x="158"
                y="224"
                width="92"
                height="9"
                rx="4.5"
                fill="#37517e"
            />
            <rect
                x="170"
                y="240"
                width="68"
                height="14"
                rx="7"
                fill="#10b981"
            />

            {/* Screen Right Cards (Attendance & Assignment bars) */}
            <rect
                x="279"
                y="156"
                width="120"
                height="50"
                rx="8"
                fill="#ffffff"
            />
            <rect x="291" y="168" width="68" height="8" rx="4" fill="#37517e" />
            <rect x="291" y="183" width="94" height="8" rx="4" fill="#47b2e4" />

            <rect
                x="279"
                y="216"
                width="120"
                height="50"
                rx="8"
                fill="#ffffff"
            />
            <rect x="291" y="228" width="76" height="8" rx="4" fill="#37517e" />
            <rect x="291" y="243" width="84" height="8" rx="4" fill="#10b981" />

            {/* Laptop Keyboard Base */}
            <path d="M76 300H464L444 322H96L76 300Z" fill="#dce6f5" />
            <rect x="232" y="304" width="76" height="6" rx="3" fill="#94a3b8" />

            {/* Floating Check-in Card (Top Left) */}
            <g>
                <rect
                    x="52"
                    y="62"
                    width="136"
                    height="56"
                    rx="12"
                    fill="#ffffff"
                />
                <circle cx="80" cy="90" r="15" fill="#d1fae5" />
                <path
                    d="M74 90L78.5 94.5L87 85.5"
                    stroke="#059669"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <rect
                    x="104"
                    y="80"
                    width="68"
                    height="8"
                    rx="4"
                    fill="#37517e"
                />
                <rect
                    x="104"
                    y="94"
                    width="48"
                    height="7"
                    rx="3.5"
                    fill="#47b2e4"
                />
            </g>

            {/* Floating Assignment Score Badge (Bottom Right) */}
            <g>
                <rect
                    x="358"
                    y="250"
                    width="134"
                    height="58"
                    rx="12"
                    fill="#ffffff"
                />
                <circle cx="386" cy="279" r="15" fill="#e0f2fe" />
                <path
                    d="M380 279H392M386 273V285"
                    stroke="#0284c7"
                    strokeWidth="3"
                    strokeLinecap="round"
                />
                <rect
                    x="410"
                    y="269"
                    width="64"
                    height="8"
                    rx="4"
                    fill="#37517e"
                />
                <rect
                    x="410"
                    y="283"
                    width="50"
                    height="7"
                    rx="3.5"
                    fill="#10b981"
                />
            </g>

            {/* Graduation Cap Top Right */}
            <g transform="translate(385, 42)">
                <polygon points="45,10 90,28 45,46 0,28" fill="#47b2e4" />
                <path d="M20 35V52C20 58 70 58 70 52V35" fill="#209dd8" />
                <line
                    x1="84"
                    y1="30"
                    x2="84"
                    y2="54"
                    stroke="#fbbf24"
                    strokeWidth="3"
                />
                <circle cx="84" cy="56" r="4" fill="#fbbf24" />
            </g>
        </svg>
    );
}

function FeaturesIllustration() {
    return (
        <svg
            viewBox="0 0 500 380"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full max-w-[440px]"
        >
            <rect
                x="35"
                y="40"
                width="430"
                height="300"
                rx="24"
                fill="#f3f5fa"
            />
            {/* Main Dashboard Window */}
            <rect
                x="70"
                y="70"
                width="360"
                height="235"
                rx="14"
                fill="#ffffff"
                stroke="#dce3ef"
                strokeWidth="2"
            />
            <rect
                x="70"
                y="70"
                width="85"
                height="235"
                rx="14"
                fill="#37517e"
            />
            <rect x="86" y="92" width="52" height="10" rx="5" fill="#47b2e4" />
            <rect
                x="86"
                y="120"
                width="46"
                height="7"
                rx="3.5"
                fill="#ffffff"
                fillOpacity="0.6"
            />
            <rect
                x="86"
                y="138"
                width="52"
                height="7"
                rx="3.5"
                fill="#ffffff"
                fillOpacity="0.6"
            />
            <rect
                x="86"
                y="156"
                width="40"
                height="7"
                rx="3.5"
                fill="#ffffff"
                fillOpacity="0.6"
            />

            {/* Content Cards (Green Active Class & Blue Task Card) */}
            <rect
                x="175"
                y="90"
                width="235"
                height="58"
                rx="10"
                fill="#ecfdf5"
                stroke="#6ee7b7"
                strokeWidth="1.5"
            />
            <circle cx="202" cy="119" r="14" fill="#10b981" />
            <path
                d="M196 119L200 123L208 115"
                stroke="#ffffff"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <rect
                x="226"
                y="108"
                width="115"
                height="9"
                rx="4.5"
                fill="#065f46"
            />
            <rect
                x="226"
                y="124"
                width="80"
                height="7"
                rx="3.5"
                fill="#10b981"
            />
            <rect
                x="356"
                y="109"
                width="42"
                height="20"
                rx="10"
                fill="#10b981"
            />

            {/* Task Bars */}
            <rect
                x="175"
                y="164"
                width="235"
                height="54"
                rx="10"
                fill="#f8fafc"
                stroke="#e2e8f0"
                strokeWidth="1.5"
            />
            <rect
                x="192"
                y="179"
                width="130"
                height="9"
                rx="4.5"
                fill="#37517e"
            />
            <rect
                x="192"
                y="196"
                width="185"
                height="8"
                rx="4"
                fill="#47b2e4"
            />

            <rect
                x="175"
                y="232"
                width="235"
                height="52"
                rx="10"
                fill="#f8fafc"
                stroke="#e2e8f0"
                strokeWidth="1.5"
            />
            <rect
                x="192"
                y="246"
                width="110"
                height="9"
                rx="4.5"
                fill="#37517e"
            />
            <rect
                x="192"
                y="263"
                width="155"
                height="8"
                rx="4"
                fill="#4668a2"
            />
        </svg>
    );
}

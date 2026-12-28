import { Head, useForm, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    CheckCircle2,
    Circle,
    Info,
    KeyRound,
    RotateCcw,
    Save,
    UserCheck,
} from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Spinner } from '@/components/ui/spinner';
import profil from '@/routes/profil';
import userPassword from '@/routes/user-password';

export default function ProfilIndex() {
    const { auth } = usePage().props;
    const user = auth.user;

    const [showOld, setShowOld] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const profileForm = useForm({
        name: user?.name ?? '',
        email: user?.email ?? '',
    });

    const pw = passwordForm.data.password;
    const confirmPw = passwordForm.data.password_confirmation;

    const checks = [
        { label: 'Minimal 8 Karakter', ok: pw.length >= 8 },
        { label: 'Huruf Besar (A - Z)', ok: /[A-Z]/.test(pw) },
        { label: 'Huruf Kecil (a - z)', ok: /[a-z]/.test(pw) },
        { label: 'Angka (0 - 9)', ok: /[0-9]/.test(pw) },
        {
            label: 'Karakter Khusus / Simbol (@, $, %, !, *, #, _, -)',
            ok: /[^A-Za-z0-9]/.test(pw),
        },
    ];
    const metCount = checks.filter((c) => c.ok).length;
    const confirmMatches = pw.length > 0 && pw === confirmPw;

    const handlePasswordSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        passwordForm.put(userPassword.update.url(), {
            preserveScroll: true,
            onSuccess: () => passwordForm.reset(),
        });
    };

    const handleProfileSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        profileForm.patch(profil.update.url(), {
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title="Profil | Sistem Absensi SMKS Al-Madani" />

            <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
                {/* Top Security Warning Banner (Screenshot 2) */}
                <div className="rounded-2xl border border-amber-200 bg-[#fffbeb] p-5 shadow-xs dark:border-amber-900/60 dark:bg-amber-950/30">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-start gap-3.5">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-900/60 dark:text-amber-300">
                                <AlertTriangle className="size-5" />
                            </span>
                            <div>
                                <h1 className="text-sm font-bold text-amber-950 sm:text-base dark:text-amber-200">
                                    Ketentuan Keamanan & Pembaruan Password
                                </h1>
                                <p className="mt-1 text-xs leading-relaxed text-amber-900/80 dark:text-amber-200/80">
                                    Password baru disarankan minimal{' '}
                                    <strong>8 karakter</strong> dan mengandung
                                    kombinasi{' '}
                                    <strong>
                                        huruf besar, huruf kecil, angka
                                    </strong>
                                    , serta{' '}
                                    <strong>karakter khusus / simbol</strong>{' '}
                                    (seperti @, $, %, !, *, #, _, -).
                                </p>
                            </div>
                        </div>
                        <span className="rounded-full bg-amber-200/80 px-3 py-1 text-[11px] font-bold text-amber-950 dark:bg-amber-900 dark:text-amber-200">
                            Wajib Diperhatikan
                        </span>
                    </div>

                    <div className="mt-3.5 flex items-center gap-2.5 rounded-xl border border-dashed border-amber-300 bg-amber-100/50 px-4 py-2.5 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                        <span className="flex size-5 shrink-0 items-center justify-center rounded bg-orange-500 text-[11px] font-bold text-white">
                            i
                        </span>
                        <span>
                            <strong className="text-orange-700 dark:text-orange-300">
                                PERHATIAN:
                            </strong>{' '}
                            Jaga kerahasiaan kata sandi akun Anda dan perbarui
                            secara berkala demi keamanan akun dan data akademik
                            SMKS Al-Madani.
                        </span>
                    </div>
                </div>

                {/* 2-Column Forms Grid */}
                <div className="grid items-start gap-6 lg:grid-cols-12">
                    {/* Left: Form Update Password */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-center gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
                            <span className="flex size-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-950 dark:text-sky-300">
                                <KeyRound className="size-4" />
                            </span>
                            <div>
                                <h2 className="text-sm font-bold text-slate-800 sm:text-base dark:text-white">
                                    Form Update Password
                                </h2>
                                <p className="text-xs text-slate-400">
                                    Perbarui kata sandi akun Anda secara berkala
                                </p>
                            </div>
                        </div>

                        <form
                            onSubmit={handlePasswordSubmit}
                            className="mt-5 space-y-4"
                        >
                            {/* Password Lama */}
                            <div>
                                <label
                                    htmlFor="current_password"
                                    className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200"
                                >
                                    Password Lama{' '}
                                    <span className="text-rose-600">*</span>
                                </label>
                                <div className="flex">
                                    <input
                                        id="current_password"
                                        type={showOld ? 'text' : 'password'}
                                        required
                                        value={
                                            passwordForm.data.current_password
                                        }
                                        onChange={(e) =>
                                            passwordForm.setData(
                                                'current_password',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Masukkan password saat ini"
                                        className="h-10 flex-1 rounded-l-lg border border-slate-200 bg-amber-50/40 px-3 text-sm outline-none focus:border-[#1e40af] dark:border-slate-700 dark:bg-slate-800"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowOld((v) => !v)}
                                        className="rounded-r-lg border border-l-0 border-rose-300 bg-white px-3.5 text-xs font-semibold text-rose-800 transition hover:bg-rose-50 dark:border-rose-800 dark:bg-slate-900 dark:text-rose-300"
                                    >
                                        Lihat / Sembunyikan
                                    </button>
                                </div>
                                <InputError
                                    message={
                                        passwordForm.errors.current_password
                                    }
                                    className="mt-1"
                                />
                            </div>

                            {/* Password Baru */}
                            <div>
                                <label
                                    htmlFor="new_password"
                                    className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200"
                                >
                                    Password Baru{' '}
                                    <span className="text-rose-600">*</span>
                                </label>
                                <div className="flex">
                                    <input
                                        id="new_password"
                                        type={showNew ? 'text' : 'password'}
                                        required
                                        value={passwordForm.data.password}
                                        onChange={(e) =>
                                            passwordForm.setData(
                                                'password',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Masukkan password baru"
                                        className="h-10 flex-1 rounded-l-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#1e40af] dark:border-slate-700 dark:bg-slate-800"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowNew((v) => !v)}
                                        className="rounded-r-lg border border-l-0 border-rose-300 bg-white px-3.5 text-xs font-semibold text-rose-800 transition hover:bg-rose-50 dark:border-rose-800 dark:bg-slate-900 dark:text-rose-300"
                                    >
                                        Lihat / Sembunyikan
                                    </button>
                                </div>
                                <InputError
                                    message={passwordForm.errors.password}
                                    className="mt-1"
                                />
                            </div>

                            {/* Konfirmasi Password Baru */}
                            <div>
                                <label
                                    htmlFor="password_confirmation"
                                    className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200"
                                >
                                    Konfirmasi Password Baru{' '}
                                    <span className="text-rose-600">*</span>
                                </label>
                                <div className="flex">
                                    <input
                                        id="password_confirmation"
                                        type={showConfirm ? 'text' : 'password'}
                                        required
                                        value={
                                            passwordForm.data
                                                .password_confirmation
                                        }
                                        onChange={(e) =>
                                            passwordForm.setData(
                                                'password_confirmation',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Ulangi password baru Anda"
                                        className="h-10 flex-1 rounded-l-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#1e40af] dark:border-slate-700 dark:bg-slate-800"
                                    />
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowConfirm((v) => !v)
                                        }
                                        className="rounded-r-lg border border-l-0 border-rose-300 bg-white px-3.5 text-xs font-semibold text-rose-800 transition hover:bg-rose-50 dark:border-rose-800 dark:bg-slate-900 dark:text-rose-300"
                                    >
                                        Lihat / Sembunyikan
                                    </button>
                                </div>
                                <InputError
                                    message={
                                        passwordForm.errors
                                            .password_confirmation
                                    }
                                    className="mt-1"
                                />
                            </div>

                            {/* Live Checklist Box */}
                            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/50">
                                <div className="mb-3 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <span className="rounded bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                                            Checklist
                                        </span>
                                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                                            Syarat Password Baru:
                                        </span>
                                    </div>
                                    <span
                                        className={`rounded px-2 py-0.5 text-[10px] font-bold text-white ${
                                            metCount === 5
                                                ? 'bg-emerald-600'
                                                : 'bg-rose-600'
                                        }`}
                                    >
                                        {metCount} / 5 Syarat
                                    </span>
                                </div>

                                <div className="grid gap-2 sm:grid-cols-2">
                                    {checks.slice(0, 4).map((item) => (
                                        <div
                                            key={item.label}
                                            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                                        >
                                            {item.ok ? (
                                                <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                                            ) : (
                                                <Circle className="size-4 shrink-0 text-slate-300" />
                                            )}
                                            <span>{item.label}</span>
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-2 space-y-2">
                                    <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                                        {checks[4].ok ? (
                                            <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                                        ) : (
                                            <Circle className="size-4 shrink-0 text-slate-300" />
                                        )}
                                        <span>{checks[4].label}</span>
                                    </div>

                                    <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                                        {confirmMatches ? (
                                            <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                                        ) : (
                                            <Circle className="size-4 shrink-0 text-slate-300" />
                                        )}
                                        <span>Konfirmasi Password Cocok</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-2.5 pt-2">
                                <button
                                    type="submit"
                                    disabled={passwordForm.processing}
                                    className="inline-flex items-center gap-2 rounded-lg bg-[#15803d] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#166534] disabled:opacity-60"
                                >
                                    {passwordForm.processing ? (
                                        <Spinner />
                                    ) : (
                                        <Save className="size-3.5" />
                                    )}
                                    Update Password
                                </button>
                                <button
                                    type="button"
                                    onClick={() => passwordForm.reset()}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-4 py-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 dark:border-rose-800 dark:bg-slate-900 dark:text-rose-300"
                                >
                                    <RotateCcw className="size-3.5" />
                                    Reset
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Right: Form Edit Profil */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-center gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
                            <span className="flex size-9 items-center justify-center rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-300">
                                <UserCheck className="size-4" />
                            </span>
                            <div>
                                <h2 className="text-sm font-bold text-slate-800 sm:text-base dark:text-white">
                                    Form Edit Profil
                                </h2>
                                <p className="text-xs text-slate-400">
                                    Kelola nama dan kontak email Anda
                                </p>
                            </div>
                        </div>

                        <div className="mt-4 flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50/70 p-3 text-xs text-sky-900 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-200">
                            <Info className="mt-0.5 size-4 shrink-0 text-sky-600" />
                            <span>
                                Pastikan alamat email aktif dan valid agar
                                selalu dapat menerima notifikasi sistem absensi
                                sekolah.
                            </span>
                        </div>

                        <form
                            onSubmit={handleProfileSubmit}
                            className="mt-4 space-y-4"
                        >
                            <div>
                                <label
                                    htmlFor="profile_name"
                                    className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200"
                                >
                                    Nama Lengkap
                                </label>
                                <input
                                    id="profile_name"
                                    type="text"
                                    required
                                    value={profileForm.data.name}
                                    onChange={(e) =>
                                        profileForm.setData(
                                            'name',
                                            e.target.value,
                                        )
                                    }
                                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#1e40af] dark:border-slate-700 dark:bg-slate-800"
                                />
                                <InputError
                                    message={profileForm.errors.name}
                                    className="mt-1"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="profile_email"
                                    className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200"
                                >
                                    Email
                                </label>
                                <input
                                    id="profile_email"
                                    type="email"
                                    required
                                    value={profileForm.data.email}
                                    onChange={(e) =>
                                        profileForm.setData(
                                            'email',
                                            e.target.value,
                                        )
                                    }
                                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#1e40af] dark:border-slate-700 dark:bg-slate-800"
                                />
                                <InputError
                                    message={profileForm.errors.email}
                                    className="mt-1"
                                />
                            </div>

                            <div className="flex items-center gap-2.5 pt-2">
                                <button
                                    type="submit"
                                    disabled={profileForm.processing}
                                    className="inline-flex items-center gap-2 rounded-lg bg-[#15803d] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#166534] disabled:opacity-60"
                                >
                                    {profileForm.processing ? (
                                        <Spinner />
                                    ) : (
                                        <Save className="size-3.5" />
                                    )}
                                    Simpan Profil
                                </button>
                                <button
                                    type="button"
                                    onClick={() =>
                                        profileForm.setData({
                                            name: user?.name ?? '',
                                            email: user?.email ?? '',
                                        })
                                    }
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-4 py-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 dark:border-rose-800 dark:bg-slate-900 dark:text-rose-300"
                                >
                                    <RotateCcw className="size-3.5" />
                                    Batal
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </>
    );
}

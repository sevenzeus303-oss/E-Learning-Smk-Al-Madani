import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    CalendarDays,
    ClipboardCheck,
    GraduationCap,
    IdCard,
    KeyRound,
    Mail,
    Pencil,
    Plus,
    Search,
    Trash2,
    UserCog,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import accounts from '@/routes/teacher/accounts';

type UserRole = 'teacher' | 'student';

type Account = {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    identity_number: string | null;
    is_attendance_coordinator: boolean;
    is_schedule_manager: boolean;
    email_verified_at: string | null;
    created_at: string;
};

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type PaginatedAccounts = {
    data: Account[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: PaginationLink[];
};

type Props = {
    accounts: PaginatedAccounts;
    filters: {
        q: string;
        role: UserRole | null;
    };
    stats: {
        total: number;
        teachers: number;
        students: number;
    };
};

type AccountForm = {
    name: string;
    email: string;
    role: UserRole;
    identity_number: string;
    password: string;
};

const emptyForm: AccountForm = {
    name: '',
    email: '',
    role: 'student',
    identity_number: '',
    password: 'password',
};

const roleLabel = (role: UserRole) => (role === 'teacher' ? 'Guru' : 'Siswa');

const paginationLabel = (label: string) => {
    if (label.includes('Previous')) {
        return '‹ Sebelumnya';
    }

    if (label.includes('Next')) {
        return 'Berikutnya ›';
    }

    return label;
};

export default function TeacherAccountsIndex({
    accounts: paginatedAccounts,
    filters,
    stats,
}: Props) {
    const { auth } = usePage().props;
    const currentUserId = auth.user?.id;

    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<Account | null>(null);
    const [search, setSearch] = useState(filters.q ?? '');
    const [roleFilter, setRoleFilter] = useState<string>(filters.role ?? 'all');

    const {
        data,
        setData,
        post,
        patch,
        processing,
        errors,
        reset,
        clearErrors,
    } = useForm<AccountForm>({ ...emptyForm });

    const applyFilters = (nextSearch = search, nextRole = roleFilter) => {
        router.get(
            accounts.index.url(),
            {
                ...(nextSearch.trim() !== '' ? { q: nextSearch.trim() } : {}),
                ...(nextRole !== 'all' ? { role: nextRole } : {}),
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const openCreate = () => {
        setEditing(null);
        setData({ ...emptyForm });
        clearErrors();
        setOpen(true);
    };

    const openEdit = (account: Account) => {
        setEditing(account);
        setData({
            name: account.name,
            email: account.email,
            role: account.role,
            identity_number: account.identity_number ?? '',
            password: '',
        });
        clearErrors();
        setOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                setOpen(false);
                setEditing(null);
                reset();
            },
        };

        if (editing) {
            patch(accounts.update.url(editing.id), options);

            return;
        }

        post(accounts.store.url(), options);
    };

    const handleDelete = (account: Account) => {
        if (account.id === currentUserId) {
            window.alert('Akun sendiri tidak dapat dihapus.');

            return;
        }

        const confirmed = window.confirm(
            `Hapus akun "${account.name}"? Semua data kelas, absensi, tugas, dan kuis milik akun ini juga akan terhapus. Tindakan ini tidak dapat dibatalkan.`,
        );

        if (!confirmed) {
            return;
        }

        router.delete(accounts.destroy.url(account.id), {
            preserveScroll: true,
        });
    };

    const handleResetPassword = (account: Account) => {
        const confirmed = window.confirm(
            `Reset password akun "${account.name}" menjadi "password"?`,
        );

        if (!confirmed) {
            return;
        }

        router.post(
            accounts.resetPassword.url(account.id),
            {},
            { preserveScroll: true },
        );
    };

    const identityLabel = data.role === 'teacher' ? 'NIP / NUPTK' : 'NIS';

    return (
        <>
            <Head title="Kelola Akun | E-Learning SMK Al-Madani" />

            <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <UserCog className="size-6 text-[#1e40af]" />
                            <h1 className="text-xl font-extrabold tracking-tight text-slate-800 sm:text-2xl dark:text-white">
                                Kelola Akun
                            </h1>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                            Tambah, ubah, hapus, dan reset password akun guru
                            serta siswa.
                        </p>
                    </div>

                    <Button
                        size="sm"
                        className="bg-[#1e40af] text-white hover:bg-[#1e3a8a]"
                        onClick={openCreate}
                    >
                        <Plus className="mr-1.5 size-4" />
                        Tambah Akun
                    </Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-center gap-3">
                            <span className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-[#1e40af] dark:bg-blue-950 dark:text-blue-300">
                                <Users className="size-5" />
                            </span>
                            <div>
                                <div className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                                    Total Akun
                                </div>
                                <div className="text-lg font-extrabold text-slate-800 dark:text-white">
                                    {stats.total}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-center gap-3">
                            <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300">
                                <GraduationCap className="size-5" />
                            </span>
                            <div>
                                <div className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                                    Guru
                                </div>
                                <div className="text-lg font-extrabold text-slate-800 dark:text-white">
                                    {stats.teachers}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-center gap-3">
                            <span className="flex size-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-300">
                                <IdCard className="size-5" />
                            </span>
                            <div>
                                <div className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                                    Siswa
                                </div>
                                <div className="text-lg font-extrabold text-slate-800 dark:text-white">
                                    {stats.students}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        applyFilters();
                    }}
                    className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                >
                    <div className="relative min-w-60 flex-1">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama, email, NIP, atau NIS..."
                            className="pl-9"
                        />
                    </div>

                    <Select
                        value={roleFilter}
                        onValueChange={(value) => {
                            setRoleFilter(value);
                            applyFilters(search, value);
                        }}
                    >
                        <SelectTrigger className="w-40">
                            <SelectValue placeholder="Semua peran" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Semua Peran</SelectItem>
                            <SelectItem value="teacher">Guru</SelectItem>
                            <SelectItem value="student">Siswa</SelectItem>
                        </SelectContent>
                    </Select>

                    <Button type="submit" variant="outline">
                        <Search className="mr-1.5 size-4" />
                        Cari
                    </Button>
                </form>

                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[50rem] text-left text-sm">
                            <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold tracking-wide text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                                <tr>
                                    <th className="px-4 py-3">Akun</th>
                                    <th className="px-4 py-3">Peran</th>
                                    <th className="px-4 py-3">NIP / NIS</th>
                                    <th className="px-4 py-3">Akses Khusus</th>
                                    <th className="px-4 py-3 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {paginatedAccounts.data.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-4 py-12 text-center text-sm text-slate-500 dark:text-slate-400"
                                        >
                                            Tidak ada akun yang cocok dengan
                                            pencarian.
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedAccounts.data.map((account) => (
                                        <tr
                                            key={account.id}
                                            className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                                        >
                                            <td className="px-4 py-3">
                                                <div className="font-semibold text-slate-800 dark:text-white">
                                                    {account.name}
                                                    {account.id ===
                                                        currentUserId && (
                                                        <span className="ml-2 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-[#1e40af] dark:bg-blue-950 dark:text-blue-300">
                                                            Anda
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                                                    <Mail className="size-3" />
                                                    {account.email}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <Badge
                                                    variant="secondary"
                                                    className={
                                                        account.role ===
                                                        'teacher'
                                                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                                                            : 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                                                    }
                                                >
                                                    {roleLabel(account.role)}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                                                {account.identity_number ?? '-'}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex flex-wrap gap-1.5">
                                                    {account.is_attendance_coordinator && (
                                                        <Badge
                                                            variant="outline"
                                                            className="border-sky-200 text-sky-700 dark:border-sky-900 dark:text-sky-300"
                                                        >
                                                            <ClipboardCheck className="size-3" />
                                                            Koordinator Absensi
                                                        </Badge>
                                                    )}
                                                    {account.is_schedule_manager && (
                                                        <Badge
                                                            variant="outline"
                                                            className="border-indigo-200 text-indigo-700 dark:border-indigo-900 dark:text-indigo-300"
                                                        >
                                                            <CalendarDays className="size-3" />
                                                            Pengelola Jadwal
                                                        </Badge>
                                                    )}
                                                    {!account.is_attendance_coordinator &&
                                                        !account.is_schedule_manager && (
                                                            <span className="text-xs text-slate-400">
                                                                -
                                                            </span>
                                                        )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center justify-end gap-1">
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        title="Edit akun"
                                                        onClick={() =>
                                                            openEdit(account)
                                                        }
                                                    >
                                                        <Pencil className="size-4" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        title="Reset password"
                                                        onClick={() =>
                                                            handleResetPassword(
                                                                account,
                                                            )
                                                        }
                                                    >
                                                        <KeyRound className="size-4" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        title="Hapus akun"
                                                        className="text-rose-600 hover:text-rose-700"
                                                        onClick={() =>
                                                            handleDelete(
                                                                account,
                                                            )
                                                        }
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 dark:border-slate-800">
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Menampilkan {paginatedAccounts.from ?? 0}-
                            {paginatedAccounts.to ?? 0} dari{' '}
                            {paginatedAccounts.total} akun
                        </p>

                        {paginatedAccounts.last_page > 1 && (
                            <div className="flex flex-wrap items-center gap-1">
                                {paginatedAccounts.links.map((link, index) =>
                                    link.url ? (
                                        <Link
                                            key={`${link.label}-${index}`}
                                            href={link.url}
                                            preserveScroll
                                            preserveState
                                            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                                                link.active
                                                    ? 'border-[#1e40af] bg-[#1e40af] text-white'
                                                    : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                                            }`}
                                        >
                                            {paginationLabel(link.label)}
                                        </Link>
                                    ) : (
                                        <span
                                            key={`${link.label}-${index}`}
                                            className="rounded-lg border border-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-300 dark:border-slate-800 dark:text-slate-600"
                                        >
                                            {paginationLabel(link.label)}
                                        </span>
                                    ),
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="max-w-lg">
                    <form onSubmit={handleSubmit}>
                        <DialogHeader>
                            <DialogTitle>
                                {editing ? 'Edit Akun' : 'Tambah Akun Baru'}
                            </DialogTitle>
                            <DialogDescription>
                                {editing
                                    ? 'Perbarui data akun pengguna.'
                                    : 'Buat akun guru atau siswa. Akun langsung aktif dan dapat digunakan untuk login.'}
                            </DialogDescription>
                        </DialogHeader>

                        <div className="grid gap-3.5 py-4">
                            <div className="grid gap-1.5">
                                <Label htmlFor="name">Nama Lengkap</Label>
                                <Input
                                    id="name"
                                    required
                                    value={data.name}
                                    onChange={(e) =>
                                        setData('name', e.target.value)
                                    }
                                    placeholder="Contoh: Wery Saputra, S.Pd.,Gr"
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    required
                                    value={data.email}
                                    onChange={(e) =>
                                        setData('email', e.target.value)
                                    }
                                    placeholder="nama@smkalmadani.sch.id"
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="grid gap-1.5">
                                    <Label>Peran</Label>
                                    <Select
                                        value={data.role}
                                        onValueChange={(value) =>
                                            setData('role', value as UserRole)
                                        }
                                        disabled={editing !== null}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="teacher">
                                                Guru
                                            </SelectItem>
                                            <SelectItem value="student">
                                                Siswa
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {editing && (
                                        <p className="text-[11px] text-slate-400">
                                            Peran akun tidak dapat diubah saat
                                            edit. Hapus lalu buat akun baru jika
                                            perlu mengganti peran.
                                        </p>
                                    )}
                                    <InputError message={errors.role} />
                                </div>

                                <div className="grid gap-1.5">
                                    <Label htmlFor="identity_number">
                                        {identityLabel}
                                    </Label>
                                    <Input
                                        id="identity_number"
                                        value={data.identity_number}
                                        onChange={(e) =>
                                            setData(
                                                'identity_number',
                                                e.target.value,
                                            )
                                        }
                                        placeholder={
                                            data.role === 'teacher'
                                                ? 'NUPTK / NIP'
                                                : 'NIS'
                                        }
                                    />
                                    <InputError
                                        message={errors.identity_number}
                                    />
                                </div>
                            </div>

                            {!editing && (
                                <div className="grid gap-1.5">
                                    <Label htmlFor="password">Password</Label>
                                    <Input
                                        id="password"
                                        type="text"
                                        required
                                        value={data.password}
                                        onChange={(e) =>
                                            setData('password', e.target.value)
                                        }
                                    />
                                    <p className="text-[11px] text-slate-400">
                                        Default: password. Pengguna dapat
                                        menggantinya lewat menu Profil.
                                    </p>
                                    <InputError message={errors.password} />
                                </div>
                            )}
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setOpen(false)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={processing}>
                                {processing && <Spinner />}
                                {editing ? 'Simpan Perubahan' : 'Buat Akun'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

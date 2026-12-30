import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    BookOpen,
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
import { getValidIdentityNumber } from '@/lib/identity';
import accounts from '@/routes/teacher/accounts';
import teacherClassrooms from '@/routes/teacher/classrooms';

type UserRole = 'teacher' | 'student';

type TeachingClassroom = {
    id: number;
    name: string;
    class_code: string | null;
    course_code: string | null;
    credits: number;
    day_of_week: string | null;
    start_time: string | null;
    end_time: string | null;
    schedule_slots:
        | {
              day_of_week: string;
              start_time: string;
              end_time: string;
          }[]
        | null;
};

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
    taught_classrooms: TeachingClassroom[];
    enrolled_classrooms?: {
        id: number;
        class_code: string | null;
    }[];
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
    classGroups: {
        class_code: string;
        students_count: number;
    }[];
};

type AccountForm = {
    name: string;
    email: string;
    role: UserRole;
    identity_number: string;
    class_code: string;
    password: string;
};

type ConfirmDialogState =
    | { type: 'reset-password'; account: Account }
    | { type: 'delete'; account: Account }
    | { type: 'self-delete-blocked'; account: Account }
    | null;

const emptyForm: AccountForm = {
    name: '',
    email: '',
    role: 'student',
    identity_number: '',
    class_code: '',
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

const slotsFor = (classroom: TeachingClassroom) => {
    if (classroom.schedule_slots && classroom.schedule_slots.length > 0) {
        return classroom.schedule_slots;
    }

    if (classroom.day_of_week) {
        return [
            {
                day_of_week: classroom.day_of_week,
                start_time: classroom.start_time ?? '',
                end_time: classroom.end_time ?? '',
            },
        ];
    }

    return [];
};

const scheduleLabel = (classroom: TeachingClassroom) => {
    const slots = slotsFor(classroom)
        .map(
            (slot) => `${slot.day_of_week} ${slot.start_time}-${slot.end_time}`,
        )
        .join(', ');

    return slots !== '' ? slots : 'Jadwal belum diatur';
};

const uniqueSubjects = (classrooms: TeachingClassroom[]) => {
    const seen = new Set<string>();

    return classrooms.filter((classroom) => {
        const key = classroom.name.trim().toLowerCase();

        if (seen.has(key)) {
            return false;
        }

        seen.add(key);

        return true;
    });
};

function SubjectBadges({ classrooms }: { classrooms: TeachingClassroom[] }) {
    const subjects = uniqueSubjects(classrooms);

    if (subjects.length === 0) {
        return <span className="text-xs text-slate-400">Belum ada mapel</span>;
    }

    return (
        <div className="flex max-w-60 flex-wrap gap-1">
            {subjects.slice(0, 3).map((classroom) => (
                <Badge
                    key={classroom.name}
                    variant="outline"
                    title={classroom.class_code ?? undefined}
                    className="border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300"
                >
                    {classroom.name}
                </Badge>
            ))}
            {subjects.length > 3 && (
                <Badge
                    variant="outline"
                    className="border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-400"
                >
                    +{subjects.length - 3}
                </Badge>
            )}
        </div>
    );
}

export default function TeacherAccountsIndex({
    accounts: paginatedAccounts,
    filters,
    stats,
    classGroups,
}: Props) {
    const { auth } = usePage().props;
    const currentUserId = auth.user?.id;

    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<Account | null>(null);
    const [search, setSearch] = useState(filters.q ?? '');
    const [roleFilter, setRoleFilter] = useState<string>(filters.role ?? 'all');
    const [confirmDialog, setConfirmDialog] =
        useState<ConfirmDialogState>(null);
    const [confirmProcessing, setConfirmProcessing] = useState(false);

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
            identity_number:
                getValidIdentityNumber(account.role, account.identity_number) ??
                '',
            class_code:
                account.role === 'student'
                    ? (account.enrolled_classrooms?.find(
                          (classroom) => classroom.class_code,
                      )?.class_code ?? '')
                    : '',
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

    const requestDelete = (account: Account) => {
        if (account.id === currentUserId) {
            setConfirmDialog({ type: 'self-delete-blocked', account });

            return;
        }

        setConfirmDialog({ type: 'delete', account });
    };

    const requestResetPassword = (account: Account) => {
        setConfirmDialog({ type: 'reset-password', account });
    };

    const executeConfirmedAction = () => {
        if (!confirmDialog || confirmDialog.type === 'self-delete-blocked') {
            setConfirmDialog(null);

            return;
        }

        setConfirmProcessing(true);

        if (confirmDialog.type === 'delete') {
            router.delete(accounts.destroy.url(confirmDialog.account.id), {
                preserveScroll: true,
                onFinish: () => {
                    setConfirmProcessing(false);
                    setConfirmDialog(null);
                },
            });

            return;
        }

        router.post(
            accounts.resetPassword.url(confirmDialog.account.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setConfirmProcessing(false);
                    setConfirmDialog(null);
                },
            },
        );
    };

    const identityLabel = data.role === 'teacher' ? 'NUPTK' : 'NIS';

    return (
        <>
            <Head title="Kelola Akun | Portal Absensi SMKS Al-Madani" />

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
                            placeholder="Cari nama, email, NUPTK, atau NIS..."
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
                                    <th className="px-4 py-3">NUPTK / NIS</th>
                                    <th className="px-4 py-3">Kelas / Mapel</th>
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
                                            colSpan={6}
                                            className="px-4 py-12 text-center text-sm text-slate-500 dark:text-slate-400"
                                        >
                                            Tidak ada akun yang cocok dengan
                                            pencarian.
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedAccounts.data.map((account) => {
                                        const validIdentity =
                                            getValidIdentityNumber(
                                                account.role,
                                                account.identity_number,
                                            );

                                        return (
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
                                                        {roleLabel(
                                                            account.role,
                                                        )}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                                                    {validIdentity ?? '-'}
                                                </td>
                                                <td className="px-4 py-3">
                                                    {account.role ===
                                                    'teacher' ? (
                                                        <SubjectBadges
                                                            classrooms={
                                                                account.taught_classrooms
                                                            }
                                                        />
                                                    ) : (
                                                        (() => {
                                                            const studentClasses =
                                                                Array.from(
                                                                    new Set(
                                                                        account.enrolled_classrooms
                                                                            ?.map(
                                                                                (
                                                                                    classroom,
                                                                                ) =>
                                                                                    classroom.class_code,
                                                                            )
                                                                            .filter(
                                                                                (
                                                                                    code,
                                                                                ): code is string =>
                                                                                    Boolean(
                                                                                        code,
                                                                                    ),
                                                                            ) ??
                                                                            [],
                                                                    ),
                                                                );

                                                            if (
                                                                studentClasses.length ===
                                                                0
                                                            ) {
                                                                return (
                                                                    <span className="text-xs text-slate-400">
                                                                        Belum
                                                                        ada
                                                                        kelas
                                                                    </span>
                                                                );
                                                            }

                                                            return (
                                                                <Badge
                                                                    variant="outline"
                                                                    className="border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300"
                                                                >
                                                                    {studentClasses.join(
                                                                        ', ',
                                                                    )}
                                                                </Badge>
                                                            );
                                                        })()
                                                    )}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {account.is_attendance_coordinator && (
                                                            <Badge
                                                                variant="outline"
                                                                className="border-sky-200 text-sky-700 dark:border-sky-900 dark:text-sky-300"
                                                            >
                                                                <ClipboardCheck className="size-3" />
                                                                Koordinator
                                                                Absensi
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
                                                                openEdit(
                                                                    account,
                                                                )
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
                                                                requestResetPassword(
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
                                                            title={
                                                                account.id ===
                                                                currentUserId
                                                                    ? 'Akun sendiri tidak dapat dihapus'
                                                                    : 'Hapus akun'
                                                            }
                                                            className="text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300"
                                                            onClick={() =>
                                                                requestDelete(
                                                                    account,
                                                                )
                                                            }
                                                        >
                                                            <Trash2 className="size-4" />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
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

            {/* Add / Edit Account Modal */}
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

                            <div
                                className={
                                    editing
                                        ? 'grid gap-3'
                                        : 'grid grid-cols-2 gap-3'
                                }
                            >
                                {!editing && (
                                    <div className="grid gap-1.5">
                                        <Label>Peran</Label>
                                        <Select
                                            value={data.role}
                                            onValueChange={(value) =>
                                                setData(
                                                    'role',
                                                    value as UserRole,
                                                )
                                            }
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
                                        <InputError message={errors.role} />
                                    </div>
                                )}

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
                                                ? 'Masukkan NUPTK (opsional)'
                                                : 'Masukkan NIS'
                                        }
                                    />
                                    <InputError
                                        message={errors.identity_number}
                                    />
                                </div>
                            </div>

                            {data.role === 'student' && (
                                <div className="grid gap-1.5">
                                    <Label>Kelas</Label>
                                    <Select
                                        value={data.class_code || 'none'}
                                        onValueChange={(value) =>
                                            setData(
                                                'class_code',
                                                value === 'none' ? '' : value,
                                            )
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Pilih kelas" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">
                                                Belum ditentukan
                                            </SelectItem>
                                            {classGroups.map((group) => (
                                                <SelectItem
                                                    key={group.class_code}
                                                    value={group.class_code}
                                                >
                                                    {group.class_code} (
                                                    {group.students_count}{' '}
                                                    siswa)
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <p className="text-[11px] text-slate-400">
                                        Siswa otomatis terdaftar di seluruh mata
                                        pelajaran kelas ini.
                                    </p>
                                    <InputError message={errors.class_code} />
                                </div>
                            )}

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

                            {editing && editing.role === 'teacher' && (
                                <div className="grid gap-2.5 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
                                            <BookOpen className="size-4 text-[#1e40af]" />
                                            Mata Pelajaran yang Diampu
                                        </div>
                                        <Button
                                            asChild
                                            size="sm"
                                            variant="outline"
                                        >
                                            <Link
                                                href={teacherClassrooms.index.url(
                                                    {
                                                        query: {
                                                            teacher_id:
                                                                editing.id,
                                                        },
                                                    },
                                                )}
                                            >
                                                Atur Mapel & Jadwal
                                            </Link>
                                        </Button>
                                    </div>

                                    {editing.taught_classrooms.length === 0 ? (
                                        <p className="text-[11px] text-slate-400">
                                            Belum ada mata pelajaran atau jadwal
                                            untuk guru ini.
                                        </p>
                                    ) : (
                                        <div className="space-y-2">
                                            {editing.taught_classrooms.map(
                                                (classroom) => (
                                                    <div
                                                        key={classroom.id}
                                                        className="rounded-lg border border-slate-100 bg-slate-50/60 px-2.5 py-2 dark:border-slate-800 dark:bg-slate-800/40"
                                                    >
                                                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                                                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                                                                {classroom.name}
                                                            </span>
                                                            <Badge
                                                                variant="outline"
                                                                className="border-slate-200 text-[10px] text-slate-500 dark:border-slate-700 dark:text-slate-400"
                                                            >
                                                                {classroom.class_code ??
                                                                    '-'}
                                                            </Badge>
                                                        </div>
                                                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400">
                                                            <span>
                                                                {scheduleLabel(
                                                                    classroom,
                                                                )}
                                                            </span>
                                                            <span>•</span>
                                                            <span>
                                                                {
                                                                    classroom.credits
                                                                }{' '}
                                                                JP
                                                            </span>
                                                        </div>
                                                    </div>
                                                ),
                                            )}
                                        </div>
                                    )}

                                    <p className="text-[11px] text-slate-400">
                                        Untuk menambah, mengganti, atau
                                        menghapus mapel, gunakan tombol Atur
                                        Mapel & Jadwal.
                                    </p>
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

            {/* Internal Confirmation Modal (Reset Password & Delete Account) */}
            <Dialog
                open={confirmDialog !== null}
                onOpenChange={(nextOpen) => {
                    if (!nextOpen && !confirmProcessing) {
                        setConfirmDialog(null);
                    }
                }}
            >
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <div
                            className={`mb-2 flex size-10 items-center justify-center rounded-xl ${
                                confirmDialog?.type === 'reset-password'
                                    ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300'
                                    : 'bg-rose-100 text-rose-600 dark:bg-rose-950/70 dark:text-rose-300'
                            }`}
                        >
                            {confirmDialog?.type === 'reset-password' ? (
                                <KeyRound className="size-5" />
                            ) : (
                                <AlertTriangle className="size-5" />
                            )}
                        </div>
                        <DialogTitle>
                            {confirmDialog?.type === 'reset-password'
                                ? 'Reset Password Akun?'
                                : confirmDialog?.type === 'self-delete-blocked'
                                  ? 'Tidak Dapat Menghapus Akun Sendiri'
                                  : 'Hapus Akun Pengguna?'}
                        </DialogTitle>
                        <DialogDescription>
                            {confirmDialog?.type === 'reset-password' ? (
                                <>
                                    Password akun{' '}
                                    <strong>
                                        {confirmDialog.account.name}
                                    </strong>{' '}
                                    ({confirmDialog.account.email}) akan diatur
                                    ulang ke password bawaan{' '}
                                    <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-100">
                                        password
                                    </code>
                                    .
                                </>
                            ) : confirmDialog?.type ===
                              'self-delete-blocked' ? (
                                <>
                                    Akun{' '}
                                    <strong>
                                        {confirmDialog.account.name}
                                    </strong>{' '}
                                    sedang digunakan pada sesi aktif ini dan
                                    tidak dapat dihapus sendiri.
                                </>
                            ) : (
                                <>
                                    Anda yakin ingin menghapus akun{' '}
                                    <strong>
                                        {confirmDialog?.account.name}
                                    </strong>
                                    ? Seluruh data jadwal dan riwayat absensi
                                    terkait akun ini juga akan ikut terhapus.
                                    Tindakan ini tidak dapat dibatalkan.
                                </>
                            )}
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="gap-2 sm:gap-2">
                        {confirmDialog?.type === 'self-delete-blocked' ? (
                            <Button
                                type="button"
                                onClick={() => setConfirmDialog(null)}
                            >
                                Mengerti
                            </Button>
                        ) : (
                            <>
                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled={confirmProcessing}
                                    onClick={() => setConfirmDialog(null)}
                                >
                                    Batal
                                </Button>
                                <Button
                                    type="button"
                                    variant={
                                        confirmDialog?.type === 'delete'
                                            ? 'destructive'
                                            : 'default'
                                    }
                                    className={
                                        confirmDialog?.type === 'reset-password'
                                            ? 'bg-[#1e40af] text-white hover:bg-[#1e3a8a]'
                                            : undefined
                                    }
                                    disabled={confirmProcessing}
                                    onClick={executeConfirmedAction}
                                >
                                    {confirmProcessing && <Spinner />}
                                    {confirmDialog?.type === 'reset-password'
                                        ? 'Ya, Reset Password'
                                        : 'Ya, Hapus Akun'}
                                </Button>
                            </>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

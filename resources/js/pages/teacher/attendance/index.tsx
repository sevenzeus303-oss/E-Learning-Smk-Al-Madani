import { Head, Link, useForm } from '@inertiajs/react';
import { ClipboardCheck, Plus } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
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
import { dashboard } from '@/routes';
import teacherAttendance from '@/routes/teacher/attendance';
import {
    formatClassroomScheduleOption,
    formatDateOnly,
} from '@/types/elearning';
import type {
    AttendanceSessionItem,
    ClassroomSummary,
} from '@/types/elearning';

type Props = {
    sessions: AttendanceSessionItem[];
    classrooms: ClassroomSummary[];
};

export default function TeacherAttendanceIndex({
    sessions,
    classrooms,
}: Props) {
    const [open, setOpen] = useState(false);
    const today = new Date().toISOString().slice(0, 10);

    const { data, setData, post, processing, errors, reset } = useForm({
        classroom_id: classrooms[0]?.id ? String(classrooms[0].id) : '',
        title: '',
        session_date: today,
        opens_at: '',
        closes_at: '',
        is_open: true,
        notes: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(teacherAttendance.store.url(), {
            onSuccess: () => {
                reset('title', 'opens_at', 'closes_at', 'notes');
                setOpen(false);
            },
        });
    };

    return (
        <>
            <Head title="Absensi Siswa (Guru)" />
            <div className="flex flex-1 flex-col gap-6 p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Absensi Siswa
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Buat sesi absensi dan kelola daftar kehadiran siswa.
                        </p>
                    </div>

                    <Dialog open={open} onOpenChange={setOpen}>
                        <DialogTrigger asChild>
                            <Button disabled={classrooms.length === 0}>
                                <Plus className="mr-2 size-4" />
                                Buat Sesi Absensi
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <form onSubmit={handleSubmit}>
                                <DialogHeader>
                                    <DialogTitle>
                                        Buat Sesi Absensi Baru
                                    </DialogTitle>
                                    <DialogDescription>
                                        Pilih kelas dan tentukan judul pertemuan
                                        untuk membuka absensi.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid gap-2">
                                        <Label>Kelas</Label>
                                        <Select
                                            value={data.classroom_id}
                                            onValueChange={(value) =>
                                                setData('classroom_id', value)
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Pilih kelas" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {classrooms.map((c) => (
                                                    <SelectItem
                                                        key={c.id}
                                                        value={String(c.id)}
                                                    >
                                                        {formatClassroomScheduleOption(
                                                            c,
                                                        )}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <InputError
                                            message={errors.classroom_id}
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="title">
                                            Judul Sesi / Pertemuan
                                        </Label>
                                        <Input
                                            id="title"
                                            required
                                            value={data.title}
                                            onChange={(e) =>
                                                setData('title', e.target.value)
                                            }
                                            placeholder="Contoh: Pertemuan 3 - Bab Persamaan Kuadrat"
                                        />
                                        <InputError message={errors.title} />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="session_date">
                                            Tanggal
                                        </Label>
                                        <Input
                                            id="session_date"
                                            type="date"
                                            required
                                            value={data.session_date}
                                            onChange={(e) =>
                                                setData(
                                                    'session_date',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                        <InputError
                                            message={errors.session_date}
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="grid gap-2">
                                            <Label htmlFor="opens_at">
                                                Jam Buka (Opsional)
                                            </Label>
                                            <Input
                                                id="opens_at"
                                                type="datetime-local"
                                                value={data.opens_at}
                                                onChange={(e) =>
                                                    setData(
                                                        'opens_at',
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                            <InputError
                                                message={errors.opens_at}
                                            />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="closes_at">
                                                Jam Tutup (Opsional)
                                            </Label>
                                            <Input
                                                id="closes_at"
                                                type="datetime-local"
                                                value={data.closes_at}
                                                onChange={(e) =>
                                                    setData(
                                                        'closes_at',
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                            <InputError
                                                message={errors.closes_at}
                                            />
                                        </div>
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="notes">
                                            Catatan (Opsional)
                                        </Label>
                                        <Input
                                            id="notes"
                                            value={data.notes}
                                            onChange={(e) =>
                                                setData('notes', e.target.value)
                                            }
                                            placeholder="Keterangan tambahan"
                                        />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button type="submit" disabled={processing}>
                                        {processing && <Spinner />}
                                        Simpan Sesi
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                {classrooms.length === 0 ? (
                    <Card>
                        <CardContent className="py-10 text-center text-sm text-muted-foreground">
                            Buat kelas terlebih dahulu di menu Kelas Saya
                            sebelum membuat sesi absensi.
                        </CardContent>
                    </Card>
                ) : sessions.length === 0 ? (
                    <Card>
                        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                            <ClipboardCheck className="size-10 text-muted-foreground" />
                            <h2 className="mt-4 text-lg font-semibold">
                                Belum Ada Sesi Absensi
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Klik tombol Buat Sesi Absensi untuk mulai
                                mencatat kehadiran siswa.
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {sessions.map((session) => (
                            <Card key={session.id}>
                                <CardHeader>
                                    <div className="flex items-start justify-between gap-2">
                                        <CardTitle className="text-base">
                                            {session.title}
                                        </CardTitle>
                                        <Badge
                                            variant={
                                                session.is_open
                                                    ? 'default'
                                                    : 'secondary'
                                            }
                                        >
                                            {session.is_open
                                                ? 'Dibuka'
                                                : 'Ditutup'}
                                        </Badge>
                                    </div>
                                    <CardDescription>
                                        {session.classroom?.name} •{' '}
                                        {formatDateOnly(session.session_date)}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <div className="text-xs text-muted-foreground">
                                        Kehadiran tercatat:{' '}
                                        <strong>
                                            {session.records_count ?? 0}
                                        </strong>{' '}
                                        /{' '}
                                        {session.classroom?.students_count ?? 0}{' '}
                                        siswa
                                    </div>
                                    <Button
                                        variant="outline"
                                        className="w-full"
                                        asChild
                                    >
                                        <Link
                                            href={teacherAttendance.show(
                                                session.id,
                                            )}
                                        >
                                            Kelola Absensi Siswa
                                        </Link>
                                    </Button>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}

TeacherAttendanceIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Absensi Siswa', href: teacherAttendance.index() },
    ],
};

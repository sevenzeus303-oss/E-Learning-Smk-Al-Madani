import { Head, Link, useForm } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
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
import teacherAssignments from '@/routes/teacher/assignments';
import type { AssignmentItem, SubmissionType } from '@/types/elearning';

type Props = {
    assignment: AssignmentItem;
};

function toLocalDatetimeInput(value: string | null | undefined): string {
    if (!value) {
        return '';
    }
    const date = new Date(value);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function TeacherAssignmentsEdit({ assignment }: Props) {
    const { data, setData, post, processing, errors } = useForm<{
        _method: 'patch';
        title: string;
        description: string;
        due_at: string;
        max_score: number;
        submission_type: SubmissionType;
        allow_late_submission: boolean;
        is_published: boolean;
        attachment: File | null;
        remove_attachment: boolean;
    }>({
        _method: 'patch',
        title: assignment.title,
        description: assignment.description ?? '',
        due_at: toLocalDatetimeInput(assignment.due_at),
        max_score: assignment.max_score,
        submission_type: assignment.submission_type ?? 'any',
        allow_late_submission: assignment.allow_late_submission ?? true,
        is_published: assignment.is_published ?? true,
        attachment: null,
        remove_attachment: false,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(teacherAssignments.update.url(assignment.id), {
            forceFormData: true,
        });
    };

    return (
        <>
            <Head title={`Edit Tugas - ${assignment.title}`} />
            <div className="flex flex-1 flex-col gap-6 p-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Edit Tugas
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Kelas: {assignment.classroom?.name}
                    </p>
                </div>

                <Card className="max-w-3xl">
                    <CardHeader>
                        <CardTitle>Perbarui Detail Tugas</CardTitle>
                        <CardDescription>
                            Ubah instruksi, tenggat waktu, atau lampiran tugas.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="grid gap-2">
                                <Label htmlFor="title">Judul Tugas</Label>
                                <Input
                                    id="title"
                                    required
                                    value={data.title}
                                    onChange={(e) =>
                                        setData('title', e.target.value)
                                    }
                                />
                                <InputError message={errors.title} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="description">
                                    Instruksi / Soal Tugas
                                </Label>
                                <textarea
                                    id="description"
                                    required
                                    rows={5}
                                    value={data.description}
                                    onChange={(e) =>
                                        setData('description', e.target.value)
                                    }
                                    className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                                />
                                <InputError message={errors.description} />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-3">
                                <div className="grid gap-2">
                                    <Label htmlFor="due_at">
                                        Tenggat Waktu
                                    </Label>
                                    <Input
                                        id="due_at"
                                        type="datetime-local"
                                        value={data.due_at}
                                        onChange={(e) =>
                                            setData('due_at', e.target.value)
                                        }
                                    />
                                    <InputError message={errors.due_at} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="max_score">
                                        Nilai Maksimal
                                    </Label>
                                    <Input
                                        id="max_score"
                                        type="number"
                                        min={1}
                                        max={1000}
                                        required
                                        value={data.max_score}
                                        onChange={(e) =>
                                            setData(
                                                'max_score',
                                                Number(e.target.value),
                                            )
                                        }
                                    />
                                    <InputError message={errors.max_score} />
                                </div>
                                <div className="grid gap-2">
                                    <Label>Tipe Jawaban</Label>
                                    <Select
                                        value={data.submission_type}
                                        onValueChange={(value) =>
                                            setData(
                                                'submission_type',
                                                value as SubmissionType,
                                            )
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="any">
                                                Bebas (Teks / File / Link)
                                            </SelectItem>
                                            <SelectItem value="file">
                                                Upload File
                                            </SelectItem>
                                            <SelectItem value="text">
                                                Jawaban Teks
                                            </SelectItem>
                                            <SelectItem value="link">
                                                Tautan / Link
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <InputError
                                        message={errors.submission_type}
                                    />
                                </div>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="attachment">
                                    Ganti / Tambah Lampiran Soal
                                </Label>
                                {assignment.attachment_name && (
                                    <div className="flex items-center justify-between rounded border px-3 py-2 text-xs">
                                        <span>
                                            Lampiran saat ini:{' '}
                                            <strong>
                                                {assignment.attachment_name}
                                            </strong>
                                        </span>
                                        <label className="flex items-center gap-1.5">
                                            <Checkbox
                                                checked={data.remove_attachment}
                                                onCheckedChange={(checked) =>
                                                    setData(
                                                        'remove_attachment',
                                                        Boolean(checked),
                                                    )
                                                }
                                            />
                                            Hapus lampiran
                                        </label>
                                    </div>
                                )}
                                <Input
                                    id="attachment"
                                    type="file"
                                    onChange={(e) =>
                                        setData(
                                            'attachment',
                                            e.target.files?.[0] ?? null,
                                        )
                                    }
                                />
                                <InputError message={errors.attachment} />
                            </div>

                            <div className="flex flex-col gap-3 pt-2">
                                <label className="flex items-center gap-2 text-sm">
                                    <Checkbox
                                        checked={data.allow_late_submission}
                                        onCheckedChange={(checked) =>
                                            setData(
                                                'allow_late_submission',
                                                Boolean(checked),
                                            )
                                        }
                                    />
                                    Izinkan pengumpulan terlambat
                                </label>
                                <label className="flex items-center gap-2 text-sm">
                                    <Checkbox
                                        checked={data.is_published}
                                        onCheckedChange={(checked) =>
                                            setData(
                                                'is_published',
                                                Boolean(checked),
                                            )
                                        }
                                    />
                                    Publikasikan ke siswa
                                </label>
                            </div>

                            <div className="flex items-center gap-3 pt-2">
                                <Button type="submit" disabled={processing}>
                                    {processing && <Spinner />}
                                    Simpan Perubahan
                                </Button>
                                <Button variant="ghost" asChild>
                                    <Link
                                        href={teacherAssignments.show(
                                            assignment.id,
                                        )}
                                    >
                                        Batal
                                    </Link>
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

TeacherAssignmentsEdit.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Manajemen Tugas', href: teacherAssignments.index() },
        { title: 'Edit Tugas', href: '#' },
    ],
};

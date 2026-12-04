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
import type { ClassroomSummary, SubmissionType } from '@/types/elearning';

type Props = {
    classrooms: ClassroomSummary[];
    defaultClassroomId: number | null;
};

export default function TeacherAssignmentsCreate({
    classrooms,
    defaultClassroomId,
}: Props) {
    const initialClassroomId =
        defaultClassroomId &&
        classrooms.some((c) => c.id === defaultClassroomId)
            ? String(defaultClassroomId)
            : classrooms[0]?.id
              ? String(classrooms[0].id)
              : '';

    const { data, setData, post, processing, errors } = useForm<{
        classroom_id: string;
        title: string;
        description: string;
        due_at: string;
        max_score: number;
        submission_type: SubmissionType;
        allow_late_submission: boolean;
        is_published: boolean;
        attachment: File | null;
    }>({
        classroom_id: initialClassroomId,
        title: '',
        description: '',
        due_at: '',
        max_score: 100,
        submission_type: 'any',
        allow_late_submission: true,
        is_published: true,
        attachment: null,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(teacherAssignments.store.url(), {
            forceFormData: true,
        });
    };

    return (
        <>
            <Head title="Buat Form Tugas" />
            <div className="flex flex-1 flex-col gap-6 p-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Buat Form Tugas Baru
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Tentukan detail tugas, tenggat waktu, dan format
                        pengumpulan untuk siswa.
                    </p>
                </div>

                {classrooms.length === 0 ? (
                    <Card>
                        <CardContent className="py-10 text-center text-sm text-muted-foreground">
                            Buat kelas terlebih dahulu sebelum membuat form
                            tugas.
                        </CardContent>
                    </Card>
                ) : (
                    <Card className="max-w-3xl">
                        <CardHeader>
                            <CardTitle>Detail Form Tugas</CardTitle>
                            <CardDescription>
                                Tugas yang dipublikasikan akan langsung muncul
                                di halaman tugas siswa.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div className="grid gap-2">
                                    <Label>Kelas Tujuan</Label>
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
                                                    {c.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <InputError message={errors.classroom_id} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="title">Judul Tugas</Label>
                                    <Input
                                        id="title"
                                        required
                                        value={data.title}
                                        onChange={(e) =>
                                            setData('title', e.target.value)
                                        }
                                        placeholder="Contoh: Tugas 1 - Latihan Soal Aljabar"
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
                                            setData(
                                                'description',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Tuliskan instruksi lengkap tugas untuk siswa..."
                                        className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                                    />
                                    <InputError message={errors.description} />
                                </div>

                                <div className="grid gap-4 sm:grid-cols-3">
                                    <div className="grid gap-2">
                                        <Label htmlFor="due_at">
                                            Tenggat Waktu (Opsional)
                                        </Label>
                                        <Input
                                            id="due_at"
                                            type="datetime-local"
                                            value={data.due_at}
                                            onChange={(e) =>
                                                setData(
                                                    'due_at',
                                                    e.target.value,
                                                )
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
                                        <InputError
                                            message={errors.max_score}
                                        />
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
                                        Lampiran Soal / Materi (Opsional, maks
                                        10 MB)
                                    </Label>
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
                                        Izinkan pengumpulan terlambat (ditandai
                                        Terlambat)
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
                                        Langsung publikasikan ke siswa
                                    </label>
                                </div>

                                <div className="flex items-center gap-3 pt-2">
                                    <Button type="submit" disabled={processing}>
                                        {processing && <Spinner />}
                                        Simpan & Publikasikan Tugas
                                    </Button>
                                    <Button variant="ghost" asChild>
                                        <Link href={teacherAssignments.index()}>
                                            Batal
                                        </Link>
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                )}
            </div>
        </>
    );
}

TeacherAssignmentsCreate.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Manajemen Tugas', href: teacherAssignments.index() },
        { title: 'Buat Tugas', href: teacherAssignments.create() },
    ],
};

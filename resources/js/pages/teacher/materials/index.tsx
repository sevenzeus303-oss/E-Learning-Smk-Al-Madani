import { Head, router, useForm } from '@inertiajs/react';
import {
    BookOpen,
    Download,
    ExternalLink,
    Link2,
    Plus,
    Trash2,
} from 'lucide-react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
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
import materialsRoutes from '@/routes/materials';
import teacherMaterials from '@/routes/teacher/materials';
import {
    formatClassroomOption,
    formatDateTime,
    type ClassroomSummary,
    type MaterialItem,
} from '@/types/elearning';

type Props = {
    classrooms: ClassroomSummary[];
    selectedClassroomId: number | null;
    materials: MaterialItem[];
};

export default function TeacherMaterialsIndex({
    classrooms,
    selectedClassroomId,
    materials,
}: Props) {
    const { data, setData, post, processing, errors, reset, transform } =
        useForm<{
            classroom_id: string;
            title: string;
            description: string;
            link_url: string;
            file: File | null;
        }>({
            classroom_id: selectedClassroomId
                ? String(selectedClassroomId)
                : '',
            title: '',
            description: '',
            link_url: '',
            file: null,
        });

    const handleClassroomChange = (value: string) => {
        router.get(
            teacherMaterials.index.url({ query: { classroom_id: value } }),
            {},
            { preserveScroll: true },
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        transform((payload) => ({
            ...payload,
            classroom_id: selectedClassroomId
                ? String(selectedClassroomId)
                : '',
        }));
        post(teacherMaterials.store.url(), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => reset('title', 'description', 'link_url', 'file'),
        });
    };

    const handleDelete = (material: MaterialItem) => {
        if (!confirm(`Hapus materi "${material.title}"?`)) {
            return;
        }

        router.delete(teacherMaterials.destroy.url(material.id), {
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title="Materi Pembelajaran | SMK Al-Madani" />
            <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
                <div>
                    <div className="flex items-center gap-2.5">
                        <BookOpen className="size-6 text-[#1e40af]" />
                        <h1 className="text-xl font-extrabold tracking-tight text-slate-800 sm:text-2xl dark:text-white">
                            Materi Pembelajaran
                        </h1>
                    </div>
                    <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                        Bagikan materi, modul, atau tautan belajar untuk siswa
                        di kelas yang Anda ampu.
                    </p>
                </div>

                {classrooms.length === 0 ? (
                    <Card>
                        <CardContent className="py-10 text-center text-sm text-muted-foreground">
                            Buat jadwal kelas terlebih dahulu sebelum
                            menambahkan materi.
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-6 lg:grid-cols-3">
                        <Card className="lg:col-span-1">
                            <CardHeader>
                                <CardTitle>Upload Materi</CardTitle>
                                <CardDescription>
                                    Isi judul dan lampirkan file atau tautan
                                    materi.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form
                                    onSubmit={handleSubmit}
                                    className="space-y-4"
                                >
                                    <div className="grid gap-1.5">
                                        <Label>Kelas</Label>
                                        <Select
                                            value={
                                                selectedClassroomId
                                                    ? String(
                                                          selectedClassroomId,
                                                      )
                                                    : ''
                                            }
                                            onValueChange={
                                                handleClassroomChange
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Pilih kelas" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {classrooms.map((classroom) => (
                                                    <SelectItem
                                                        key={classroom.id}
                                                        value={String(
                                                            classroom.id,
                                                        )}
                                                    >
                                                        {formatClassroomOption(
                                                            classroom,
                                                        )}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <InputError
                                            message={errors.classroom_id}
                                        />
                                    </div>

                                    <div className="grid gap-1.5">
                                        <Label htmlFor="title">
                                            Judul Materi
                                        </Label>
                                        <Input
                                            id="title"
                                            required
                                            value={data.title}
                                            onChange={(e) =>
                                                setData('title', e.target.value)
                                            }
                                            placeholder="Contoh: Modul 1 - Pengenalan Pemrograman"
                                        />
                                        <InputError message={errors.title} />
                                    </div>

                                    <div className="grid gap-1.5">
                                        <Label htmlFor="description">
                                            Deskripsi (Opsional)
                                        </Label>
                                        <textarea
                                            id="description"
                                            rows={4}
                                            value={data.description}
                                            onChange={(e) =>
                                                setData(
                                                    'description',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Ringkasan atau catatan materi..."
                                            className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                                        />
                                        <InputError
                                            message={errors.description}
                                        />
                                    </div>

                                    <div className="grid gap-1.5">
                                        <Label htmlFor="link_url">
                                            Tautan Materi (Opsional)
                                        </Label>
                                        <Input
                                            id="link_url"
                                            type="url"
                                            value={data.link_url}
                                            onChange={(e) =>
                                                setData(
                                                    'link_url',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="https://..."
                                        />
                                        <InputError message={errors.link_url} />
                                    </div>

                                    <div className="grid gap-1.5">
                                        <Label htmlFor="file">
                                            File Materi (Opsional, maks 10 MB)
                                        </Label>
                                        <Input
                                            id="file"
                                            type="file"
                                            onChange={(e) =>
                                                setData(
                                                    'file',
                                                    e.target.files?.[0] ?? null,
                                                )
                                            }
                                        />
                                        <InputError message={errors.file} />
                                    </div>

                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        className="w-full bg-[#1e40af] text-white hover:bg-[#1e3a8a]"
                                    >
                                        {processing ? (
                                            <Spinner />
                                        ) : (
                                            <Plus className="mr-1.5 size-4" />
                                        )}
                                        Tambah Materi
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>

                        <Card className="lg:col-span-2">
                            <CardHeader>
                                <CardTitle>
                                    Daftar Materi ({materials.length})
                                </CardTitle>
                                <CardDescription>
                                    Materi yang sudah dibagikan ke siswa pada
                                    kelas ini.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {materials.length === 0 ? (
                                    <p className="text-sm text-muted-foreground">
                                        Belum ada materi di kelas ini.
                                    </p>
                                ) : (
                                    <div className="space-y-3">
                                        {materials.map((material) => (
                                            <div
                                                key={material.id}
                                                className="rounded-xl border p-4"
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <div>
                                                        <div className="font-semibold">
                                                            {material.title}
                                                        </div>
                                                        <div className="text-[11px] text-muted-foreground">
                                                            {formatDateTime(
                                                                material.created_at,
                                                            )}
                                                        </div>
                                                    </div>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="text-rose-600"
                                                        onClick={() =>
                                                            handleDelete(
                                                                material,
                                                            )
                                                        }
                                                        title="Hapus materi"
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </Button>
                                                </div>

                                                {material.description && (
                                                    <p className="mt-2 text-sm whitespace-pre-line text-slate-600 dark:text-slate-300">
                                                        {material.description}
                                                    </p>
                                                )}

                                                <div className="mt-3 flex flex-wrap gap-2">
                                                    {material.file_name && (
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            asChild
                                                        >
                                                            <a
                                                                href={materialsRoutes.download.url(
                                                                    material.id,
                                                                )}
                                                            >
                                                                <Download className="mr-1.5 size-4" />
                                                                {
                                                                    material.file_name
                                                                }
                                                            </a>
                                                        </Button>
                                                    )}
                                                    {material.link_url && (
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            asChild
                                                        >
                                                            <a
                                                                href={
                                                                    material.link_url
                                                                }
                                                                target="_blank"
                                                                rel="noreferrer"
                                                            >
                                                                <Link2 className="mr-1.5 size-4" />
                                                                Buka Tautan
                                                                <ExternalLink className="ml-1 size-3.5" />
                                                            </a>
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                )}
            </div>
        </>
    );
}

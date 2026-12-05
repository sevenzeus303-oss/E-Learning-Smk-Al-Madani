import { Head, router } from '@inertiajs/react';
import {
    BookOpen,
    Download,
    ExternalLink,
    FileText,
    Link2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import materialsRoutes from '@/routes/materials';
import studentMaterials from '@/routes/student/materials';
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

export default function StudentMaterialsIndex({
    classrooms,
    selectedClassroomId,
    materials,
}: Props) {
    const handleClassroomChange = (value: string) => {
        router.get(
            studentMaterials.index.url({ query: { classroom_id: value } }),
            {},
            { preserveScroll: true },
        );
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
                        Unduh materi, modul, atau buka tautan belajar dari guru
                        Anda.
                    </p>
                </div>

                {classrooms.length === 0 ? (
                    <Card>
                        <CardContent className="py-10 text-center text-sm text-muted-foreground">
                            Anda belum terdaftar di kelas mana pun.
                        </CardContent>
                    </Card>
                ) : (
                    <Card>
                        <CardHeader>
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <CardTitle>
                                        Daftar Materi ({materials.length})
                                    </CardTitle>
                                    <CardDescription>
                                        Pilih kelas untuk melihat materi yang
                                        dibagikan guru.
                                    </CardDescription>
                                </div>
                                <div className="w-full sm:w-72">
                                    <Select
                                        value={
                                            selectedClassroomId
                                                ? String(selectedClassroomId)
                                                : ''
                                        }
                                        onValueChange={handleClassroomChange}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Pilih kelas" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {classrooms.map((classroom) => (
                                                <SelectItem
                                                    key={classroom.id}
                                                    value={String(classroom.id)}
                                                >
                                                    {formatClassroomOption(
                                                        classroom,
                                                    )}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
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
                                            <div className="flex items-start gap-3">
                                                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#1e40af] dark:bg-blue-950/60 dark:text-blue-300">
                                                    <FileText className="size-4" />
                                                </span>
                                                <div className="min-w-0 flex-1">
                                                    <div className="font-semibold">
                                                        {material.title}
                                                    </div>
                                                    <div className="text-[11px] text-muted-foreground">
                                                        {material.teacher
                                                            ?.name ??
                                                            'Guru'}{' '}
                                                        •{' '}
                                                        {formatDateTime(
                                                            material.created_at,
                                                        )}
                                                    </div>

                                                    {material.description && (
                                                        <p className="mt-2 text-sm whitespace-pre-line text-slate-600 dark:text-slate-300">
                                                            {
                                                                material.description
                                                            }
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
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}
            </div>
        </>
    );
}

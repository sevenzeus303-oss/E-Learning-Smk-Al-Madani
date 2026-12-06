import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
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
import materialsRoutes from '@/routes/materials';
import studentClassrooms from '@/routes/student/classrooms';
import {
    formatDateTime,
    type ClassroomSummary,
    type MaterialItem,
} from '@/types/elearning';

type Props = {
    classroom: ClassroomSummary | null;
    materials: MaterialItem[];
};

export default function StudentMaterialsIndex({ classroom, materials }: Props) {
    return (
        <>
            <Head
                title={
                    classroom
                        ? `Materi ${classroom.name} | SMK Al-Madani`
                        : 'Materi Pembelajaran | SMK Al-Madani'
                }
            />
            <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
                <div>
                    <Link
                        href={studentClassrooms.index()}
                        className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1e40af] hover:underline"
                    >
                        <ArrowLeft className="size-3.5" />
                        Kembali ke Jadwal Mata Pelajaran
                    </Link>
                    <div className="flex items-center gap-2.5">
                        <BookOpen className="size-6 text-[#1e40af]" />
                        <h1 className="text-xl font-extrabold tracking-tight text-slate-800 sm:text-2xl dark:text-white">
                            {classroom
                                ? `Materi ${classroom.name}`
                                : 'Materi Pembelajaran'}
                        </h1>
                    </div>
                    <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                        {classroom ? (
                            <>
                                Kelas: {classroom.class_code ?? '-'} • Guru:{' '}
                                {classroom.teacher?.name ?? '-'}
                            </>
                        ) : (
                            'Unduh materi, modul, atau buka tautan belajar dari guru Anda.'
                        )}
                    </p>
                </div>

                {!classroom ? (
                    <Card>
                        <CardContent className="py-10 text-center text-sm text-muted-foreground">
                            Anda belum terdaftar di kelas mana pun.
                        </CardContent>
                    </Card>
                ) : (
                    <Card>
                        <CardHeader>
                            <CardTitle>
                                Daftar Materi ({materials.length})
                            </CardTitle>
                            <CardDescription>
                                Materi pembelajaran yang dibagikan untuk mata
                                pelajaran {classroom.name}
                                {classroom.class_code
                                    ? ` (${classroom.class_code})`
                                    : ''}
                                .
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {materials.length === 0 ? (
                                <p className="text-sm text-muted-foreground">
                                    Belum ada materi untuk mata pelajaran ini.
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

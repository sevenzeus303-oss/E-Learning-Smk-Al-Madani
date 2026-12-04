import { Head, Link } from '@inertiajs/react';
import { FileText, Plus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { dashboard } from '@/routes';
import teacherAssignments from '@/routes/teacher/assignments';
import { formatDateTime } from '@/types/elearning';
import type { AssignmentItem } from '@/types/elearning';

type Props = {
    assignments: AssignmentItem[];
};

export default function TeacherAssignmentsIndex({ assignments }: Props) {
    return (
        <>
            <Head title="Manajemen Tugas (Guru)" />
            <div className="flex flex-1 flex-col gap-6 p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Manajemen Tugas
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Buat form tugas untuk siswa dan periksa hasil
                            pengumpulannya.
                        </p>
                    </div>
                    <Button asChild>
                        <Link href={teacherAssignments.create()}>
                            <Plus className="mr-2 size-4" />
                            Buat Form Tugas
                        </Link>
                    </Button>
                </div>

                {assignments.length === 0 ? (
                    <Card>
                        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                            <FileText className="size-10 text-muted-foreground" />
                            <h2 className="mt-4 text-lg font-semibold">
                                Belum Ada Tugas
                            </h2>
                            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                                Buat form tugas pertama Anda agar siswa di kelas
                                dapat mengerjakan dan mengirim jawabannya.
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {assignments.map((assignment) => (
                            <Card key={assignment.id} className="flex flex-col">
                                <CardHeader>
                                    <div className="flex items-start justify-between gap-2">
                                        <CardTitle className="text-base">
                                            {assignment.title}
                                        </CardTitle>
                                        <Badge
                                            variant={
                                                assignment.is_published
                                                    ? 'default'
                                                    : 'secondary'
                                            }
                                        >
                                            {assignment.is_published
                                                ? 'Dipublikasikan'
                                                : 'Draft'}
                                        </Badge>
                                    </div>
                                    <CardDescription>
                                        {assignment.classroom?.name}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="mt-auto space-y-3">
                                    <div className="text-xs text-muted-foreground">
                                        <div>
                                            Tenggat:{' '}
                                            {formatDateTime(assignment.due_at)}
                                        </div>
                                        <div className="mt-1">
                                            Dikumpulkan:{' '}
                                            <strong>
                                                {assignment.submissions_count ??
                                                    0}
                                            </strong>{' '}
                                            /{' '}
                                            {assignment.classroom
                                                ?.students_count ?? 0}{' '}
                                            siswa
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            className="flex-1"
                                            asChild
                                        >
                                            <Link
                                                href={teacherAssignments.show(
                                                    assignment.id,
                                                )}
                                            >
                                                Lihat Pengumpulan
                                            </Link>
                                        </Button>
                                        <Button variant="ghost" asChild>
                                            <Link
                                                href={teacherAssignments.edit(
                                                    assignment.id,
                                                )}
                                            >
                                                Edit
                                            </Link>
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}

TeacherAssignmentsIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Manajemen Tugas', href: teacherAssignments.index() },
    ],
};

import { Head, Link } from '@inertiajs/react';
import { FileText } from 'lucide-react';
import { useState } from 'react';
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
import studentAssignments from '@/routes/student/assignments';
import { formatDateTime } from '@/types/elearning';
import type { AssignmentItem } from '@/types/elearning';

type FilterTab = 'all' | 'pending' | 'submitted' | 'graded';

type Props = {
    assignments: AssignmentItem[];
};

export default function StudentAssignmentsIndex({ assignments }: Props) {
    const [filter, setFilter] = useState<FilterTab>('all');

    const filtered = assignments.filter((a) => {
        if (filter === 'pending') {
            return !a.my_submission;
        }
        if (filter === 'submitted') {
            return a.my_submission !== null && a.my_submission !== undefined;
        }
        if (filter === 'graded') {
            return a.my_submission?.graded_at != null;
        }
        return true;
    });

    return (
        <>
            <Head title="Tugas Saya (Siswa)" />
            <div className="flex flex-1 flex-col gap-6 p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Tugas Saya
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Lihat daftar tugas dari guru dan kirimkan jawaban
                            Anda.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                        {(
                            [
                                ['all', 'Semua'],
                                ['pending', 'Belum Dikerjakan'],
                                ['submitted', 'Sudah Dikumpulkan'],
                                ['graded', 'Sudah Dinilai'],
                            ] as [FilterTab, string][]
                        ).map(([key, label]) => (
                            <Button
                                key={key}
                                size="sm"
                                variant={filter === key ? 'default' : 'outline'}
                                onClick={() => setFilter(key)}
                            >
                                {label}
                            </Button>
                        ))}
                    </div>
                </div>

                {filtered.length === 0 ? (
                    <Card>
                        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                            <FileText className="size-10 text-muted-foreground" />
                            <h2 className="mt-4 text-lg font-semibold">
                                Tidak Ada Tugas
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Belum ada tugas yang sesuai dengan filter ini.
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {filtered.map((assignment) => (
                            <Card key={assignment.id} className="flex flex-col">
                                <CardHeader>
                                    <div className="flex items-start justify-between gap-2">
                                        <CardTitle className="text-base">
                                            {assignment.title}
                                        </CardTitle>
                                        {assignment.my_submission ? (
                                            assignment.my_submission.score !==
                                            null ? (
                                                <Badge>
                                                    Nilai:{' '}
                                                    {
                                                        assignment.my_submission
                                                            .score
                                                    }
                                                    /{assignment.max_score}
                                                </Badge>
                                            ) : (
                                                <Badge variant="secondary">
                                                    Dikumpulkan
                                                </Badge>
                                            )
                                        ) : assignment.is_past_due ? (
                                            <Badge variant="destructive">
                                                Terlewat
                                            </Badge>
                                        ) : (
                                            <Badge variant="outline">
                                                Belum Dikumpulkan
                                            </Badge>
                                        )}
                                    </div>
                                    <CardDescription>
                                        {assignment.classroom?.name} • Guru:{' '}
                                        {assignment.teacher?.name}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="mt-auto space-y-4">
                                    <div className="text-xs text-muted-foreground">
                                        Tenggat:{' '}
                                        {formatDateTime(assignment.due_at)}
                                    </div>
                                    <Button
                                        variant="outline"
                                        className="w-full"
                                        asChild
                                    >
                                        <Link
                                            href={studentAssignments.show(
                                                assignment.id,
                                            )}
                                        >
                                            {assignment.my_submission
                                                ? 'Lihat Pengumpulan'
                                                : 'Kerjakan & Kirim Tugas'}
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

StudentAssignmentsIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Tugas Saya', href: studentAssignments.index() },
    ],
};

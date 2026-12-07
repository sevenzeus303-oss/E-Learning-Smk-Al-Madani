import { Head, Link, router } from '@inertiajs/react';
import { FileText, Plus, RotateCcw, Search } from 'lucide-react';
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
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { dashboard } from '@/routes';
import teacherAssignments from '@/routes/teacher/assignments';
import { formatDateTime } from '@/types/elearning';
import type { AssignmentItem } from '@/types/elearning';

type Filters = {
    class_code?: string | null;
    subject?: string | null;
    status?: string | null;
    q?: string | null;
};

type Props = {
    assignments: AssignmentItem[];
    classGroups: { class_code: string; students_count: number }[];
    subjects: string[];
    filters: Filters;
};

export default function TeacherAssignmentsIndex({
    assignments,
    classGroups,
    subjects,
    filters,
}: Props) {
    const [search, setSearch] = useState(filters.q ?? '');
    const [classFilter, setClassFilter] = useState(filters.class_code ?? 'all');
    const [subjectFilter, setSubjectFilter] = useState(
        filters.subject ?? 'all',
    );
    const [statusFilter, setStatusFilter] = useState(filters.status ?? 'all');

    const applyFilters = (
        nextSearch = search,
        nextClass = classFilter,
        nextSubject = subjectFilter,
        nextStatus = statusFilter,
    ) => {
        router.get(
            teacherAssignments.index.url(),
            {
                ...(nextSearch.trim() !== '' ? { q: nextSearch.trim() } : {}),
                ...(nextClass !== 'all' ? { class_code: nextClass } : {}),
                ...(nextSubject !== 'all' ? { subject: nextSubject } : {}),
                ...(nextStatus !== 'all' ? { status: nextStatus } : {}),
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const resetFilters = () => {
        setSearch('');
        setClassFilter('all');
        setSubjectFilter('all');
        setStatusFilter('all');

        router.get(
            teacherAssignments.index.url(),
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const hasActiveFilters =
        search.trim() !== '' ||
        classFilter !== 'all' ||
        subjectFilter !== 'all' ||
        statusFilter !== 'all';

    return (
        <>
            <Head title="Manajemen Tugas (Guru)" />
            <div className="flex flex-1 flex-col gap-6 p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-2xl font-bold tracking-tight">
                                Manajemen Tugas
                            </h1>
                            <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white">
                                {assignments.length} Tugas
                            </span>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Kelola tugas dari semua mata pelajaran yang Anda
                            ajar, lalu saring berdasarkan kelas.
                        </p>
                    </div>
                    <Button asChild>
                        <Link href={teacherAssignments.create()}>
                            <Plus className="mr-2 size-4" />
                            Buat Form Tugas
                        </Link>
                    </Button>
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
                            placeholder="Cari judul tugas..."
                            className="pl-9"
                        />
                    </div>

                    <Select
                        value={classFilter}
                        onValueChange={(value) => {
                            setClassFilter(value);
                            applyFilters(
                                search,
                                value,
                                subjectFilter,
                                statusFilter,
                            );
                        }}
                    >
                        <SelectTrigger className="w-48">
                            <SelectValue placeholder="Semua Kelas" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Semua Kelas</SelectItem>
                            {classGroups.map((group) => (
                                <SelectItem
                                    key={group.class_code}
                                    value={group.class_code}
                                >
                                    {group.class_code} ({group.students_count}{' '}
                                    siswa)
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select
                        value={subjectFilter}
                        onValueChange={(value) => {
                            setSubjectFilter(value);
                            applyFilters(
                                search,
                                classFilter,
                                value,
                                statusFilter,
                            );
                        }}
                    >
                        <SelectTrigger className="w-48">
                            <SelectValue placeholder="Semua Mapel" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                Semua Mata Pelajaran
                            </SelectItem>
                            {subjects.map((subject) => (
                                <SelectItem key={subject} value={subject}>
                                    {subject}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select
                        value={statusFilter}
                        onValueChange={(value) => {
                            setStatusFilter(value);
                            applyFilters(
                                search,
                                classFilter,
                                subjectFilter,
                                value,
                            );
                        }}
                    >
                        <SelectTrigger className="w-40">
                            <SelectValue placeholder="Semua Status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Semua Status</SelectItem>
                            <SelectItem value="published">
                                Dipublikasikan
                            </SelectItem>
                            <SelectItem value="draft">Draft</SelectItem>
                        </SelectContent>
                    </Select>

                    <Button type="submit" variant="outline">
                        <Search className="mr-1.5 size-4" />
                        Cari
                    </Button>

                    {hasActiveFilters && (
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={resetFilters}
                        >
                            <RotateCcw className="mr-1.5 size-4" />
                            Reset
                        </Button>
                    )}
                </form>

                {assignments.length === 0 ? (
                    <Card>
                        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                            <FileText className="size-10 text-muted-foreground" />
                            <h2 className="mt-4 text-lg font-semibold">
                                {hasActiveFilters
                                    ? 'Tidak Ada Tugas yang Cocok'
                                    : 'Belum Ada Tugas'}
                            </h2>
                            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                                {hasActiveFilters
                                    ? 'Coba ubah kata kunci atau filter kelas, mata pelajaran, dan status tugas.'
                                    : 'Buat form tugas pertama Anda agar siswa di kelas dapat mengerjakan dan mengirim jawabannya.'}
                            </p>
                            {hasActiveFilters && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="mt-4"
                                    onClick={resetFilters}
                                >
                                    <RotateCcw className="mr-1.5 size-4" />
                                    Reset Filter
                                </Button>
                            )}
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
                                    <CardDescription className="flex flex-wrap items-center gap-2">
                                        <span>
                                            {assignment.classroom?.name}
                                        </span>
                                        {assignment.classroom?.class_code && (
                                            <Badge variant="outline">
                                                Kelas{' '}
                                                {
                                                    assignment.classroom
                                                        .class_code
                                                }
                                            </Badge>
                                        )}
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

import { Head, Link, router, useForm } from '@inertiajs/react';
import { Download, ExternalLink, Pencil, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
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
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { dashboard } from '@/routes';
import assignmentsRoutes from '@/routes/assignments';
import submissionsRoutes from '@/routes/submissions';
import teacherAssignments from '@/routes/teacher/assignments';
import teacherSubmissions from '@/routes/teacher/submissions';
import { formatDateTime, formatFileSize } from '@/types/elearning';
import type {
    AssignmentItem,
    AssignmentSubmissionItem,
    StudentSummary,
} from '@/types/elearning';

type StudentSubmissionRow = {
    student: StudentSummary;
    submission: AssignmentSubmissionItem | null;
};

type Props = {
    assignment: AssignmentItem;
    studentSubmissions: StudentSubmissionRow[];
};

export default function TeacherAssignmentsShow({
    assignment,
    studentSubmissions,
}: Props) {
    const [gradingRow, setGradingRow] = useState<StudentSubmissionRow | null>(
        null,
    );

    const { data, setData, post, processing, errors, reset } = useForm({
        score: '',
        feedback: '',
    });

    const openGradeDialog = (row: StudentSubmissionRow) => {
        if (!row.submission) {
            return;
        }
        setGradingRow(row);
        setData({
            score:
                row.submission.score !== null
                    ? String(row.submission.score)
                    : '',
            feedback: row.submission.feedback ?? '',
        });
    };

    const handleGradeSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!gradingRow?.submission) {
            return;
        }
        post(teacherSubmissions.grade.url(gradingRow.submission.id), {
            preserveScroll: true,
            onSuccess: () => {
                setGradingRow(null);
                reset();
            },
        });
    };

    const handleDelete = () => {
        if (!confirm(`Hapus tugas "${assignment.title}"?`)) {
            return;
        }
        router.delete(teacherAssignments.destroy.url(assignment.id));
    };

    const submittedCount = studentSubmissions.filter(
        (r) => r.submission !== null,
    ).length;
    const notSubmittedCount = studentSubmissions.length - submittedCount;

    const [submissionFilter, setSubmissionFilter] = useState<
        'all' | 'submitted' | 'not-submitted'
    >('all');
    const [search, setSearch] = useState('');

    const filteredSubmissions = useMemo(() => {
        const query = search.trim().toLowerCase();

        return studentSubmissions.filter((row) => {
            if (submissionFilter === 'submitted' && row.submission === null) {
                return false;
            }

            if (
                submissionFilter === 'not-submitted' &&
                row.submission !== null
            ) {
                return false;
            }

            if (query === '') {
                return true;
            }

            const name = row.student.name.toLowerCase();
            const nis = (row.student.identity_number ?? '').toLowerCase();

            return name.includes(query) || nis.includes(query);
        });
    }, [studentSubmissions, submissionFilter, search]);

    return (
        <>
            <Head title={`Tugas - ${assignment.title}`} />
            <div className="flex flex-1 flex-col gap-6 p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-2xl font-bold tracking-tight">
                                {assignment.title}
                            </h1>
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
                        <p className="mt-1 text-sm text-muted-foreground">
                            {assignment.classroom?.name} • Tenggat:{' '}
                            {formatDateTime(assignment.due_at)} • Nilai Maks:{' '}
                            {assignment.max_score}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button variant="outline" asChild>
                            <Link href={teacherAssignments.edit(assignment.id)}>
                                <Pencil className="mr-2 size-4" />
                                Edit Tugas
                            </Link>
                        </Button>
                        <Button
                            variant="destructive"
                            size="icon"
                            onClick={handleDelete}
                            title="Hapus Tugas"
                        >
                            <Trash2 className="size-4" />
                        </Button>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">
                            Instruksi Tugas
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <p className="text-sm whitespace-pre-line">
                            {assignment.description}
                        </p>
                        {assignment.attachment_name && (
                            <div>
                                <Button variant="outline" size="sm" asChild>
                                    <a
                                        href={assignmentsRoutes.attachment.url(
                                            assignment.id,
                                        )}
                                    >
                                        <Download className="mr-2 size-4" />
                                        Unduh Lampiran Soal:{' '}
                                        {assignment.attachment_name}
                                    </a>
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>
                            Pengumpulan Siswa ({submittedCount} /{' '}
                            {studentSubmissions.length})
                        </CardTitle>
                        <CardDescription>
                            Periksa jawaban siswa dan berikan nilai serta
                            feedback.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {studentSubmissions.length === 0 ? (
                            <p className="py-6 text-center text-sm text-muted-foreground">
                                Belum ada siswa di kelas ini.
                            </p>
                        ) : (
                            <>
                                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex flex-wrap gap-2">
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant={
                                                submissionFilter === 'all'
                                                    ? 'default'
                                                    : 'outline'
                                            }
                                            onClick={() =>
                                                setSubmissionFilter('all')
                                            }
                                        >
                                            {`Semua (${studentSubmissions.length})`}
                                        </Button>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant={
                                                submissionFilter === 'submitted'
                                                    ? 'default'
                                                    : 'outline'
                                            }
                                            onClick={() =>
                                                setSubmissionFilter('submitted')
                                            }
                                        >
                                            {`Sudah Mengumpulkan (${submittedCount})`}
                                        </Button>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant={
                                                submissionFilter ===
                                                'not-submitted'
                                                    ? 'default'
                                                    : 'outline'
                                            }
                                            onClick={() =>
                                                setSubmissionFilter(
                                                    'not-submitted',
                                                )
                                            }
                                        >
                                            {`Belum Mengumpulkan (${notSubmittedCount})`}
                                        </Button>
                                    </div>

                                    <div className="relative w-full max-w-xs">
                                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                                        <Input
                                            value={search}
                                            onChange={(e) =>
                                                setSearch(e.target.value)
                                            }
                                            placeholder="Cari nama atau NIS siswa..."
                                            className="pl-9"
                                            autoComplete="off"
                                        />
                                    </div>
                                </div>

                                {filteredSubmissions.length === 0 ? (
                                    <p className="py-6 text-center text-sm text-muted-foreground">
                                        Tidak ada siswa yang cocok dengan
                                        filter.
                                    </p>
                                ) : (
                                    <div className="space-y-4">
                                        {filteredSubmissions.map((row) => (
                                            <div
                                                key={row.student.id}
                                                className="rounded-lg border p-4"
                                            >
                                                <div className="flex flex-wrap items-start justify-between gap-3">
                                                    <div>
                                                        <div className="font-semibold">
                                                            {row.student.name}
                                                        </div>
                                                        <div className="text-xs text-muted-foreground">
                                                            {row.student
                                                                .identity_number
                                                                ? `NIS: ${row.student.identity_number} • `
                                                                : ''}
                                                            {row.student.email}
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-wrap items-center gap-2">
                                                        {!row.submission ? (
                                                            <Badge variant="outline">
                                                                Belum
                                                                Mengumpulkan
                                                            </Badge>
                                                        ) : (
                                                            <>
                                                                <Badge
                                                                    variant={
                                                                        row
                                                                            .submission
                                                                            .is_late
                                                                            ? 'destructive'
                                                                            : 'secondary'
                                                                    }
                                                                >
                                                                    {row
                                                                        .submission
                                                                        .is_late
                                                                        ? 'Terlambat'
                                                                        : 'Tepat Waktu'}
                                                                </Badge>
                                                                {row.submission
                                                                    .score !==
                                                                null ? (
                                                                    <Badge>
                                                                        Nilai:{' '}
                                                                        {
                                                                            row
                                                                                .submission
                                                                                .score
                                                                        }{' '}
                                                                        /{' '}
                                                                        {
                                                                            assignment.max_score
                                                                        }
                                                                    </Badge>
                                                                ) : (
                                                                    <Badge variant="outline">
                                                                        Belum
                                                                        Dinilai
                                                                    </Badge>
                                                                )}
                                                                <Button
                                                                    size="sm"
                                                                    onClick={() =>
                                                                        openGradeDialog(
                                                                            row,
                                                                        )
                                                                    }
                                                                >
                                                                    {row
                                                                        .submission
                                                                        .score !==
                                                                    null
                                                                        ? 'Ubah Nilai'
                                                                        : 'Beri Nilai'}
                                                                </Button>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>

                                                {row.submission && (
                                                    <div className="mt-3 space-y-2 border-t pt-3 text-sm">
                                                        <div className="text-xs text-muted-foreground">
                                                            Dikumpulkan pada:{' '}
                                                            {formatDateTime(
                                                                row.submission
                                                                    .submitted_at,
                                                            )}
                                                        </div>
                                                        {row.submission
                                                            .answer_text && (
                                                            <p className="rounded bg-muted/50 p-3 whitespace-pre-line">
                                                                {
                                                                    row
                                                                        .submission
                                                                        .answer_text
                                                                }
                                                            </p>
                                                        )}
                                                        <div className="flex flex-wrap gap-2">
                                                            {row.submission
                                                                .file_name && (
                                                                <Button
                                                                    variant="outline"
                                                                    size="sm"
                                                                    asChild
                                                                >
                                                                    <a
                                                                        href={submissionsRoutes.download.url(
                                                                            row
                                                                                .submission
                                                                                .id,
                                                                        )}
                                                                    >
                                                                        <Download className="mr-2 size-3.5" />
                                                                        {
                                                                            row
                                                                                .submission
                                                                                .file_name
                                                                        }{' '}
                                                                        (
                                                                        {formatFileSize(
                                                                            row
                                                                                .submission
                                                                                .file_size,
                                                                        )}
                                                                        )
                                                                    </a>
                                                                </Button>
                                                            )}
                                                            {row.submission
                                                                .external_url && (
                                                                <Button
                                                                    variant="outline"
                                                                    size="sm"
                                                                    asChild
                                                                >
                                                                    <a
                                                                        href={
                                                                            row
                                                                                .submission
                                                                                .external_url
                                                                        }
                                                                        target="_blank"
                                                                        rel="noreferrer"
                                                                    >
                                                                        <ExternalLink className="mr-2 size-3.5" />
                                                                        Buka
                                                                        Tautan
                                                                        Jawaban
                                                                    </a>
                                                                </Button>
                                                            )}
                                                        </div>
                                                        {row.submission
                                                            .feedback && (
                                                            <div className="text-xs text-muted-foreground">
                                                                <strong>
                                                                    Feedback
                                                                    Guru:
                                                                </strong>{' '}
                                                                {
                                                                    row
                                                                        .submission
                                                                        .feedback
                                                                }
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}
                    </CardContent>
                </Card>

                <Dialog
                    open={gradingRow !== null}
                    onOpenChange={(isOpen) => {
                        if (!isOpen) {
                            setGradingRow(null);
                        }
                    }}
                >
                    <DialogContent>
                        <form onSubmit={handleGradeSubmit}>
                            <DialogHeader>
                                <DialogTitle>
                                    Nilai Tugas - {gradingRow?.student.name}
                                </DialogTitle>
                                <DialogDescription>
                                    Masukkan nilai (0 - {assignment.max_score})
                                    dan catatan feedback untuk siswa.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="score">
                                        Nilai (Maks {assignment.max_score})
                                    </Label>
                                    <Input
                                        id="score"
                                        type="number"
                                        min={0}
                                        max={assignment.max_score}
                                        required
                                        value={data.score}
                                        onChange={(e) =>
                                            setData('score', e.target.value)
                                        }
                                    />
                                    <InputError message={errors.score} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="feedback">
                                        Feedback (Opsional)
                                    </Label>
                                    <textarea
                                        id="feedback"
                                        rows={3}
                                        value={data.feedback}
                                        onChange={(e) =>
                                            setData('feedback', e.target.value)
                                        }
                                        placeholder="Catatan atau masukan untuk siswa..."
                                        className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                                    />
                                    <InputError message={errors.feedback} />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="submit" disabled={processing}>
                                    {processing && <Spinner />}
                                    Simpan Nilai
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </>
    );
}

TeacherAssignmentsShow.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Manajemen Tugas', href: teacherAssignments.index() },
        { title: 'Detail Tugas', href: '#' },
    ],
};

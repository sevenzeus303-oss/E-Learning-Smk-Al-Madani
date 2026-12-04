import { Head, useForm } from '@inertiajs/react';
import { Award, CheckCircle2, Download, ExternalLink } from 'lucide-react';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { dashboard } from '@/routes';
import assignmentsRoutes from '@/routes/assignments';
import studentAssignments from '@/routes/student/assignments';
import submissionsRoutes from '@/routes/submissions';
import { formatDateTime, formatFileSize } from '@/types/elearning';
import type {
    AssignmentItem,
    AssignmentSubmissionItem,
} from '@/types/elearning';

type Props = {
    assignment: AssignmentItem;
    submission: AssignmentSubmissionItem | null;
};

export default function StudentAssignmentsShow({
    assignment,
    submission,
}: Props) {
    const isGraded = submission?.graded_at != null;
    const isLockedByDeadline =
        Boolean(assignment.is_past_due) &&
        assignment.allow_late_submission === false;

    const { data, setData, post, processing, errors } = useForm<{
        answer_text: string;
        external_url: string;
        file: File | null;
    }>({
        answer_text: submission?.answer_text ?? '',
        external_url: submission?.external_url ?? '',
        file: null,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(studentAssignments.submit.url(assignment.id), {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title={`Tugas - ${assignment.title}`} />
            <div className="flex flex-1 flex-col gap-6 p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            {assignment.title}
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {assignment.classroom?.name} • Guru:{' '}
                            {assignment.teacher?.name} • Tenggat:{' '}
                            {formatDateTime(assignment.due_at)} • Nilai Maks:{' '}
                            {assignment.max_score}
                        </p>
                    </div>
                    <div>
                        {submission ? (
                            isGraded ? (
                                <Badge>
                                    Dinilai: {submission.score}/
                                    {assignment.max_score}
                                </Badge>
                            ) : (
                                <Badge variant="secondary">
                                    Sudah Dikumpulkan
                                </Badge>
                            )
                        ) : (
                            <Badge variant="outline">Belum Dikumpulkan</Badge>
                        )}
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <CardTitle className="text-base">
                                Instruksi Dari Guru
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
                            <CardTitle className="flex items-center gap-2 text-base">
                                <Award className="size-4" />
                                Status & Penilaian
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                            {!submission ? (
                                <p className="text-muted-foreground">
                                    Anda belum mengirimkan tugas ini.
                                </p>
                            ) : (
                                <>
                                    <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                                        <CheckCircle2 className="size-4" />
                                        <span>
                                            Dikumpulkan pada{' '}
                                            {formatDateTime(
                                                submission.submitted_at,
                                            )}
                                        </span>
                                    </div>
                                    {submission.is_late && (
                                        <Badge variant="destructive">
                                            Dikumpulkan Terlambat
                                        </Badge>
                                    )}
                                    <div className="border-t pt-3">
                                        <div className="text-xs text-muted-foreground">
                                            Nilai
                                        </div>
                                        <div className="text-2xl font-bold">
                                            {submission.score !== null
                                                ? `${submission.score} / ${assignment.max_score}`
                                                : 'Menunggu penilaian'}
                                        </div>
                                    </div>
                                    {submission.feedback && (
                                        <div className="rounded-md bg-muted p-3 text-xs">
                                            <strong>Catatan Guru:</strong>
                                            <p className="mt-1 whitespace-pre-line">
                                                {submission.feedback}
                                            </p>
                                        </div>
                                    )}
                                </>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <Card className="max-w-3xl">
                    <CardHeader>
                        <CardTitle>Form Pengumpulan Tugas</CardTitle>
                        <CardDescription>
                            {isGraded
                                ? 'Tugas sudah dinilai oleh guru sehingga jawaban tidak dapat diubah lagi.'
                                : isLockedByDeadline
                                  ? 'Tenggat waktu telah berakhir dan tugas ini tidak menerima pengumpulan terlambat.'
                                  : 'Isi jawaban teks, tautan, atau unggah file tugas Anda.'}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="grid gap-2">
                                <Label htmlFor="answer_text">
                                    Jawaban Teks
                                </Label>
                                <textarea
                                    id="answer_text"
                                    rows={5}
                                    disabled={isGraded || isLockedByDeadline}
                                    value={data.answer_text}
                                    onChange={(e) =>
                                        setData('answer_text', e.target.value)
                                    }
                                    placeholder="Tuliskan jawaban atau catatan pengumpulan tugas di sini..."
                                    className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-60"
                                />
                                <InputError message={errors.answer_text} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="external_url">
                                    Tautan Jawaban (Opsional, misal Google Drive
                                    / GitHub)
                                </Label>
                                <Input
                                    id="external_url"
                                    type="url"
                                    disabled={isGraded || isLockedByDeadline}
                                    value={data.external_url}
                                    onChange={(e) =>
                                        setData('external_url', e.target.value)
                                    }
                                    placeholder="https://..."
                                />
                                <InputError message={errors.external_url} />
                                {submission?.external_url && (
                                    <a
                                        href={submission.external_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1 text-xs text-primary underline"
                                    >
                                        <ExternalLink className="size-3" />
                                        Buka tautan yang sudah dikirim
                                    </a>
                                )}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="file">
                                    Unggah File Tugas (Opsional, maks 10 MB)
                                </Label>
                                {submission?.file_name && (
                                    <div className="flex items-center justify-between rounded border px-3 py-2 text-xs">
                                        <span>
                                            File terkirim:{' '}
                                            <strong>
                                                {submission.file_name}
                                            </strong>{' '}
                                            (
                                            {formatFileSize(
                                                submission.file_size,
                                            )}
                                            )
                                        </span>
                                        <a
                                            href={submissionsRoutes.download.url(
                                                submission.id,
                                            )}
                                            className="inline-flex items-center gap-1 font-medium text-primary underline"
                                        >
                                            <Download className="size-3" />
                                            Unduh
                                        </a>
                                    </div>
                                )}
                                <Input
                                    id="file"
                                    type="file"
                                    disabled={isGraded || isLockedByDeadline}
                                    onChange={(e) =>
                                        setData(
                                            'file',
                                            e.target.files?.[0] ?? null,
                                        )
                                    }
                                />
                                <InputError message={errors.file} />
                            </div>

                            {!isGraded && !isLockedByDeadline && (
                                <Button type="submit" disabled={processing}>
                                    {processing && <Spinner />}
                                    {submission
                                        ? 'Perbarui Pengumpulan Tugas'
                                        : 'Kirim Tugas'}
                                </Button>
                            )}
                        </form>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

StudentAssignmentsShow.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Tugas Saya', href: studentAssignments.index() },
        { title: 'Detail Tugas', href: '#' },
    ],
};

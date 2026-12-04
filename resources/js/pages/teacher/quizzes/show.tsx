import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import teacherQuizzes from '@/routes/teacher/quizzes';
import { formatDateTime } from '@/types/elearning';
import type {
    QuizAttemptItem,
    QuizItem,
    StudentSummary,
} from '@/types/elearning';

type StudentAttemptRow = {
    student: StudentSummary;
    attempt: QuizAttemptItem | null;
};

type Props = {
    quiz: QuizItem;
    studentAttempts: StudentAttemptRow[];
};

export default function TeacherQuizzesShow({ quiz, studentAttempts }: Props) {
    const handleDelete = () => {
        if (!confirm(`Hapus kuis "${quiz.title}"?`)) {
            return;
        }
        router.delete(teacherQuizzes.destroy.url(quiz.id));
    };

    return (
        <>
            <Head title={`${quiz.title} | Detail Kuis`} />

            <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <Link
                            href={teacherQuizzes.index()}
                            className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1e40af] hover:underline"
                        >
                            <ArrowLeft className="size-3.5" />
                            Kembali ke Manajemen Kuis
                        </Link>
                        <h1 className="text-xl font-extrabold text-slate-800 sm:text-2xl dark:text-white">
                            {quiz.title}
                        </h1>
                        <p className="text-xs text-slate-500">
                            {quiz.classroom?.name} • Durasi:{' '}
                            {quiz.duration_minutes} Menit • Batas:{' '}
                            {formatDateTime(quiz.due_at)}
                        </p>
                    </div>

                    <Button
                        variant="destructive"
                        size="sm"
                        onClick={handleDelete}
                    >
                        <Trash2 className="mr-1.5 size-4" />
                        Hapus Kuis
                    </Button>
                </div>

                <div className="grid gap-6 lg:grid-cols-12">
                    <Card className="lg:col-span-6">
                        <CardHeader>
                            <CardTitle className="text-base">
                                Butir Soal & Kunci Jawaban (
                                {quiz.questions?.length ?? 0})
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {(quiz.questions ?? []).map((q, idx) => (
                                <div
                                    key={q.id}
                                    className="rounded-xl border p-4 text-xs"
                                >
                                    <div className="font-bold text-slate-800 dark:text-white">
                                        {idx + 1}. {q.question_text}
                                    </div>
                                    <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                                        {(['a', 'b', 'c', 'd'] as const).map(
                                            (opt) => (
                                                <div
                                                    key={opt}
                                                    className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 ${
                                                        q.correct_option === opt
                                                            ? 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                                                            : 'text-slate-600 dark:text-slate-300'
                                                    }`}
                                                >
                                                    <span>
                                                        <strong className="uppercase">
                                                            {opt}.
                                                        </strong>{' '}
                                                        {q[`option_${opt}`]}
                                                    </span>
                                                    {q.correct_option ===
                                                        opt && (
                                                        <CheckCircle2 className="size-3.5 text-emerald-600" />
                                                    )}
                                                </div>
                                            ),
                                        )}
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    <Card className="lg:col-span-6">
                        <CardHeader>
                            <CardTitle className="text-base">
                                Rekap Nilai Kuis Siswa
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {studentAttempts.length === 0 ? (
                                <p className="text-sm text-muted-foreground">
                                    Belum ada siswa terdaftar di kelas ini.
                                </p>
                            ) : (
                                <div className="divide-y text-xs">
                                    {studentAttempts.map((row) => (
                                        <div
                                            key={row.student.id}
                                            className="flex items-center justify-between py-3"
                                        >
                                            <div>
                                                <div className="font-bold text-slate-800 dark:text-white">
                                                    {row.student.name}
                                                </div>
                                                <div className="text-slate-400">
                                                    NIS:{' '}
                                                    {row.student
                                                        .identity_number ?? '-'}
                                                </div>
                                            </div>
                                            {row.attempt ? (
                                                <div className="text-right">
                                                    <Badge className="bg-emerald-600 text-white">
                                                        Nilai:{' '}
                                                        {row.attempt.score} /{' '}
                                                        {row.attempt.max_score}
                                                    </Badge>
                                                    <div className="mt-0.5 text-[11px] text-slate-400">
                                                        {
                                                            row.attempt
                                                                .correct_count
                                                        }
                                                        /
                                                        {
                                                            row.attempt
                                                                .total_questions
                                                        }{' '}
                                                        benar
                                                    </div>
                                                </div>
                                            ) : (
                                                <Badge variant="outline">
                                                    Belum Mengerjakan
                                                </Badge>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

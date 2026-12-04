import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    Award,
    CheckCircle2,
    Clock,
    Send,
    XCircle,
} from 'lucide-react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import studentQuizzes from '@/routes/student/quizzes';
import { formatDateTime } from '@/types/elearning';
import type { QuizAttemptItem, QuizItem } from '@/types/elearning';

type Props = {
    quiz: QuizItem;
    attempt: QuizAttemptItem | null;
};

const OPTION_KEYS = ['a', 'b', 'c', 'd'] as const;

export default function StudentQuizzesShow({ quiz, attempt }: Props) {
    const questions = quiz.questions ?? [];
    const isSubmitted = attempt !== null;
    const isClosed = Boolean(quiz.is_past_due) && !isSubmitted;

    const initialAnswers: Record<string, string> = {};
    for (const q of questions) {
        initialAnswers[String(q.id)] = attempt?.answers?.[String(q.id)] ?? '';
    }

    const { data, setData, post, processing, errors } = useForm<{
        answers: Record<string, string>;
    }>({
        answers: initialAnswers,
    });

    const selectAnswer = (questionId: number, option: string) => {
        if (isSubmitted || isClosed) {
            return;
        }
        setData('answers', {
            ...data.answers,
            [String(questionId)]: option,
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(studentQuizzes.submit.url(quiz.id), {
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title={`${quiz.title} | Kuis SMK Al-Madani`} />

            <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <Link
                            href={studentQuizzes.index()}
                            className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1e40af] hover:underline"
                        >
                            <ArrowLeft className="size-3.5" />
                            Kembali ke Daftar Kuis
                        </Link>
                        <h1 className="text-xl font-extrabold text-slate-800 sm:text-2xl dark:text-white">
                            {quiz.title}
                        </h1>
                        <p className="mt-0.5 text-xs text-slate-500">
                            {quiz.classroom?.name} • Durasi:{' '}
                            {quiz.duration_minutes} Menit • Batas:{' '}
                            {formatDateTime(quiz.due_at)}
                        </p>
                    </div>

                    {attempt && (
                        <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3 dark:border-emerald-900 dark:bg-emerald-950/40">
                            <Award className="size-7 text-emerald-600" />
                            <div>
                                <div className="text-[11px] font-bold text-emerald-700 uppercase">
                                    Nilai Akhir Anda
                                </div>
                                <div className="text-xl font-extrabold text-emerald-800 dark:text-emerald-300">
                                    {attempt.score} / {attempt.max_score}{' '}
                                    <span className="text-xs font-medium">
                                        ({attempt.correct_count}/
                                        {attempt.total_questions} Benar)
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {questions.map((question, idx) => {
                        const chosen = data.answers[String(question.id)] ?? '';
                        return (
                            <div
                                key={question.id}
                                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-start gap-3">
                                        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#1e40af] text-xs font-bold text-white">
                                            {idx + 1}
                                        </span>
                                        <p className="pt-0.5 text-sm leading-relaxed font-semibold text-slate-800 dark:text-white">
                                            {question.question_text}
                                        </p>
                                    </div>
                                    <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                        {question.points} Poin
                                    </span>
                                </div>

                                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                                    {OPTION_KEYS.map((key) => {
                                        const optionText =
                                            question[`option_${key}`];
                                        const isSelected = chosen === key;
                                        const isCorrectOption =
                                            isSubmitted &&
                                            question.correct_option === key;
                                        const isWrongChoice =
                                            isSubmitted &&
                                            isSelected &&
                                            question.correct_option !== key;

                                        return (
                                            <button
                                                key={key}
                                                type="button"
                                                disabled={
                                                    isSubmitted || isClosed
                                                }
                                                onClick={() =>
                                                    selectAnswer(
                                                        question.id,
                                                        key,
                                                    )
                                                }
                                                className={`flex items-center justify-between gap-2 rounded-xl border p-3.5 text-left text-xs transition ${
                                                    isCorrectOption
                                                        ? 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                                                        : isWrongChoice
                                                          ? 'border-rose-400 bg-rose-50 font-semibold text-rose-900 dark:bg-rose-950/50 dark:text-rose-200'
                                                          : isSelected
                                                            ? 'border-[#1e40af] bg-blue-50 font-semibold text-[#1e40af] dark:bg-blue-950/50 dark:text-blue-200'
                                                            : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
                                                }`}
                                            >
                                                <span className="flex items-center gap-2.5">
                                                    <span className="flex size-6 shrink-0 items-center justify-center rounded-md border font-bold uppercase">
                                                        {key}
                                                    </span>
                                                    <span>{optionText}</span>
                                                </span>
                                                {isCorrectOption && (
                                                    <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                                                )}
                                                {isWrongChoice && (
                                                    <XCircle className="size-4 shrink-0 text-rose-600" />
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}

                    <InputError
                        message={
                            (errors as Record<string, string | undefined>)
                                .answers
                        }
                    />

                    {!isSubmitted && !isClosed && questions.length > 0 && (
                        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                            <span className="flex items-center gap-2 text-xs text-slate-500">
                                <Clock className="size-4 text-[#1e40af]" />
                                Pastikan seluruh soal telah dijawab sebelum
                                mengirim kuis.
                            </span>
                            <Button
                                type="submit"
                                disabled={processing}
                                className="bg-[#168a53] text-white hover:bg-[#137546]"
                            >
                                {processing ? (
                                    <Spinner />
                                ) : (
                                    <Send className="mr-2 size-4" />
                                )}
                                Kirim Jawaban Kuis
                            </Button>
                        </div>
                    )}
                </form>
            </div>
        </>
    );
}

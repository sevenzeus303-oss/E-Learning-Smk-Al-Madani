import { Head, Link } from '@inertiajs/react';
import {
    CheckCircle2,
    Clock,
    FileQuestion,
    GraduationCap,
    PlayCircle,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import studentQuizzes from '@/routes/student/quizzes';
import { formatDateTime } from '@/types/elearning';
import type { QuizItem } from '@/types/elearning';

type Props = {
    quizzes: QuizItem[];
};

export default function StudentQuizzesIndex({ quizzes }: Props) {
    return (
        <>
            <Head title="Kuis | E-Learning SMK Al-Madani" />

            <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
                <div>
                    <div className="flex items-center gap-2.5">
                        <FileQuestion className="size-6 text-emerald-600" />
                        <h1 className="text-xl font-extrabold tracking-tight text-slate-800 sm:text-2xl dark:text-white">
                            Kuis Mata Pelajaran
                        </h1>
                    </div>
                    <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                        Daftar kuis evaluasi dari jadwal mata pelajaran yang
                        Anda ikuti.
                    </p>
                </div>

                {quizzes.length === 0 ? (
                    <Card>
                        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                            <FileQuestion className="size-10 text-muted-foreground" />
                            <h2 className="mt-4 text-base font-bold">
                                Belum Ada Kuis Aktif
                            </h2>
                            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                                Saat guru mempublikasikan kuis pada kelas Anda,
                                kuis akan tampil di halaman ini.
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                        {quizzes.map((quiz) => {
                            const done = quiz.my_attempt != null;
                            return (
                                <div
                                    key={quiz.id}
                                    className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
                                >
                                    <div
                                        className={`p-5 text-white ${
                                            done
                                                ? 'bg-gradient-to-r from-emerald-600 to-teal-600'
                                                : 'bg-gradient-to-r from-[#1e3a8a] to-[#2563eb]'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                                                Kuis Online
                                            </span>
                                            {done ? (
                                                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                                                    <CheckCircle2 className="size-3" />
                                                    Nilai:{' '}
                                                    {quiz.my_attempt?.score}
                                                </span>
                                            ) : (
                                                <Badge
                                                    variant={
                                                        quiz.is_past_due
                                                            ? 'destructive'
                                                            : 'secondary'
                                                    }
                                                >
                                                    {quiz.is_past_due
                                                        ? 'Berakhir'
                                                        : 'Tersedia'}
                                                </Badge>
                                            )}
                                        </div>
                                        <h2 className="mt-3 text-base font-extrabold">
                                            {quiz.title}
                                        </h2>
                                        <div className="mt-1 flex items-center gap-1.5 text-xs text-white/90">
                                            <GraduationCap className="size-3.5" />
                                            <span>{quiz.classroom?.name}</span>
                                        </div>
                                    </div>

                                    <div className="flex flex-1 flex-col p-5 text-xs">
                                        {quiz.description && (
                                            <p className="mb-3 line-clamp-2 text-slate-500">
                                                {quiz.description}
                                            </p>
                                        )}

                                        <div className="mt-auto space-y-2 border-t border-slate-100 pt-3 text-slate-600 dark:border-slate-800 dark:text-slate-300">
                                            <div className="flex justify-between">
                                                <span>Jumlah Soal:</span>
                                                <strong>
                                                    {quiz.questions_count ?? 0}{' '}
                                                    Butir
                                                </strong>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="flex items-center gap-1">
                                                    <Clock className="size-3.5" />
                                                    Durasi:
                                                </span>
                                                <strong>
                                                    {quiz.duration_minutes}{' '}
                                                    Menit
                                                </strong>
                                            </div>
                                            <div className="flex justify-between">
                                                <span>Batas Waktu:</span>
                                                <strong>
                                                    {formatDateTime(
                                                        quiz.due_at,
                                                    )}
                                                </strong>
                                            </div>

                                            <Button
                                                className={`mt-3 w-full text-white ${
                                                    done
                                                        ? 'bg-emerald-600 hover:bg-emerald-700'
                                                        : 'bg-[#1e40af] hover:bg-[#1e3a8a]'
                                                }`}
                                                asChild
                                            >
                                                <Link
                                                    href={studentQuizzes.show(
                                                        quiz.id,
                                                    )}
                                                >
                                                    <PlayCircle className="mr-2 size-4" />
                                                    {done
                                                        ? 'Lihat Hasil Kuis'
                                                        : 'Mulai Kerjakan Kuis'}
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </>
    );
}

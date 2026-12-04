import { Head, Link } from '@inertiajs/react';
import { Clock, FileQuestion, GraduationCap, Plus, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import teacherQuizzes from '@/routes/teacher/quizzes';
import { formatDateTime } from '@/types/elearning';
import type { QuizItem } from '@/types/elearning';

type Props = {
    quizzes: QuizItem[];
};

export default function TeacherQuizzesIndex({ quizzes }: Props) {
    return (
        <>
            <Head title="Manajemen Kuis | E-Learning SMK Al-Madani" />

            <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <FileQuestion className="size-6 text-emerald-600" />
                            <h1 className="text-xl font-extrabold tracking-tight text-slate-800 sm:text-2xl dark:text-white">
                                Manajemen Kuis Mata Pelajaran
                            </h1>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                            Buat kuis pilihan ganda untuk kelas Anda dan lihat
                            hasil nilai siswa secara otomatis.
                        </p>
                    </div>

                    <Button
                        className="bg-[#1e40af] text-white hover:bg-[#1e3a8a]"
                        asChild
                    >
                        <Link href={teacherQuizzes.create()}>
                            <Plus className="mr-1.5 size-4" />
                            Buat Kuis Baru
                        </Link>
                    </Button>
                </div>

                {quizzes.length === 0 ? (
                    <Card>
                        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                            <FileQuestion className="size-10 text-muted-foreground" />
                            <h2 className="mt-4 text-base font-bold">
                                Belum Ada Kuis
                            </h2>
                            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                                Klik tombol Buat Kuis Baru untuk menyusun soal
                                kuis pilihan ganda bagi siswa.
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                        {quizzes.map((quiz) => (
                            <div
                                key={quiz.id}
                                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
                            >
                                <div className="bg-gradient-to-r from-[#1e3a8a] to-[#2563eb] p-5 text-white">
                                    <div className="flex items-center justify-between">
                                        <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                                            {quiz.questions_count ?? 0} Soal
                                        </span>
                                        <span className="rounded-full bg-emerald-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                                            Aktif
                                        </span>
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
                                    <div className="mt-auto space-y-2 text-slate-600 dark:text-slate-300">
                                        <div className="flex justify-between">
                                            <span className="flex items-center gap-1">
                                                <Clock className="size-3.5" />
                                                Durasi:
                                            </span>
                                            <strong>
                                                {quiz.duration_minutes} Menit
                                            </strong>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="flex items-center gap-1">
                                                <Users className="size-3.5" />
                                                Sudah Mengerjakan:
                                            </span>
                                            <strong>
                                                {quiz.attempts_count ?? 0} /{' '}
                                                {quiz.classroom
                                                    ?.students_count ?? 0}{' '}
                                                Siswa
                                            </strong>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Batas Waktu:</span>
                                            <strong>
                                                {formatDateTime(quiz.due_at)}
                                            </strong>
                                        </div>

                                        <Button
                                            variant="outline"
                                            className="mt-3 w-full"
                                            asChild
                                        >
                                            <Link
                                                href={teacherQuizzes.show(
                                                    quiz.id,
                                                )}
                                            >
                                                Lihat Soal & Nilai Siswa
                                            </Link>
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}

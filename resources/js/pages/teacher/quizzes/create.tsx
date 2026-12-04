import { Head, Link, useForm } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import teacherQuizzes from '@/routes/teacher/quizzes';
import {
    formatClassroomOption,
    type ClassroomSummary,
} from '@/types/elearning';

type QuestionDraft = {
    question_text: string;
    option_a: string;
    option_b: string;
    option_c: string;
    option_d: string;
    correct_option: 'a' | 'b' | 'c' | 'd';
};

const QUESTION_COUNTS = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50];

function emptyQuestion(): QuestionDraft {
    return {
        question_text: '',
        option_a: '',
        option_b: '',
        option_c: '',
        option_d: '',
        correct_option: 'a',
    };
}

function pointsForQuestion(index: number, total: number): number {
    const basePoints = Math.floor(100 / total);
    const remainder = 100 % total;

    return basePoints + (index < remainder ? 1 : 0);
}

type Props = {
    classrooms: ClassroomSummary[];
    defaultClassroomId: number | null;
};

export default function TeacherQuizzesCreate({
    classrooms,
    defaultClassroomId,
}: Props) {
    const initialClassroomId =
        defaultClassroomId &&
        classrooms.some((c) => c.id === defaultClassroomId)
            ? String(defaultClassroomId)
            : classrooms[0]?.id
              ? String(classrooms[0].id)
              : '';

    const { data, setData, post, processing, errors } = useForm<{
        classroom_id: string;
        title: string;
        description: string;
        duration_minutes: number;
        due_at: string;
        is_published: boolean;
        questions: QuestionDraft[];
    }>({
        classroom_id: initialClassroomId,
        title: '',
        description: '',
        duration_minutes: 30,
        due_at: '',
        is_published: true,
        questions: Array.from({ length: 5 }, emptyQuestion),
    });

    const setQuestionCount = (count: number) => {
        setData(
            'questions',
            Array.from(
                { length: count },
                (_, index) => data.questions[index] ?? emptyQuestion(),
            ),
        );
    };

    const questionCount = data.questions.length;
    const basePoints = Math.floor(100 / questionCount);
    const pointRemainder = 100 % questionCount;
    const pointsSummary =
        pointRemainder === 0
            ? `${basePoints} poin per soal`
            : `${basePoints + 1} poin untuk ${pointRemainder} soal pertama, ${basePoints} poin untuk sisanya`;

    const updateQuestion = <K extends keyof QuestionDraft>(
        index: number,
        field: K,
        value: QuestionDraft[K],
    ) => {
        setData(
            'questions',
            data.questions.map((q, i) =>
                i === index ? { ...q, [field]: value } : q,
            ),
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(teacherQuizzes.store.url());
    };

    return (
        <>
            <Head title="Buat Kuis Baru | SMK Al-Madani" />

            <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
                <div>
                    <h1 className="text-xl font-extrabold text-slate-800 sm:text-2xl dark:text-white">
                        Buat Kuis Pilihan Ganda
                    </h1>
                    <p className="text-xs text-slate-500 sm:text-sm">
                        Susun soal pilihan ganda beserta kunci jawaban untuk
                        penilaian otomatis.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="max-w-4xl space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                Informasi Kuis
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-1.5">
                                    <Label>Kelas Tujuan</Label>
                                    <Select
                                        value={data.classroom_id}
                                        onValueChange={(v) =>
                                            setData('classroom_id', v)
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Pilih kelas" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {classrooms.map((c) => (
                                                <SelectItem
                                                    key={c.id}
                                                    value={String(c.id)}
                                                >
                                                    {formatClassroomOption(c)}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <InputError message={errors.classroom_id} />
                                </div>

                                <div className="grid gap-1.5">
                                    <Label htmlFor="title">Judul Kuis</Label>
                                    <Input
                                        id="title"
                                        required
                                        value={data.title}
                                        onChange={(e) =>
                                            setData('title', e.target.value)
                                        }
                                        placeholder="Contoh: Kuis Pertemuan 3 - Jaringan Dasar"
                                    />
                                    <InputError message={errors.title} />
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-3">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="duration">
                                        Durasi (Menit)
                                    </Label>
                                    <Input
                                        id="duration"
                                        type="number"
                                        min={5}
                                        max={240}
                                        required
                                        value={data.duration_minutes}
                                        onChange={(e) =>
                                            setData(
                                                'duration_minutes',
                                                Number(e.target.value),
                                            )
                                        }
                                    />
                                </div>

                                <div className="grid gap-1.5">
                                    <Label>Jumlah Soal</Label>
                                    <Select
                                        value={String(questionCount)}
                                        onValueChange={(value) =>
                                            setQuestionCount(Number(value))
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {QUESTION_COUNTS.map((count) => (
                                                <SelectItem
                                                    key={count}
                                                    value={String(count)}
                                                >
                                                    {count} Soal
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="grid gap-1.5">
                                    <Label htmlFor="due_at">
                                        Batas Akhir Pengerjaan (Opsional)
                                    </Label>
                                    <Input
                                        id="due_at"
                                        type="datetime-local"
                                        value={data.due_at}
                                        onChange={(e) =>
                                            setData('due_at', e.target.value)
                                        }
                                    />
                                </div>
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="description">
                                    Petunjuk Pengerjaan (Opsional)
                                </Label>
                                <Input
                                    id="description"
                                    value={data.description}
                                    onChange={(e) =>
                                        setData('description', e.target.value)
                                    }
                                    placeholder="Kerjakan soal dengan jujur dan teliti."
                                />
                            </div>
                        </CardContent>
                    </Card>

                    <div className="space-y-4">
                        <div>
                            <h2 className="text-base font-bold">
                                Daftar Soal ({questionCount})
                            </h2>
                            <p className="text-xs text-muted-foreground">
                                Total 100 poin • {pointsSummary}
                            </p>
                        </div>

                        {data.questions.map((q, idx) => (
                            <Card key={idx}>
                                <CardContent className="space-y-4 pt-6">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-bold text-[#1e40af]">
                                            Soal #{idx + 1}
                                        </span>
                                        <span className="text-xs font-semibold text-muted-foreground">
                                            {pointsForQuestion(
                                                idx,
                                                questionCount,
                                            )}{' '}
                                            poin
                                        </span>
                                    </div>

                                    <div className="grid gap-1.5">
                                        <Label>Pertanyaan</Label>
                                        <textarea
                                            required
                                            rows={2}
                                            value={q.question_text}
                                            onChange={(e) =>
                                                updateQuestion(
                                                    idx,
                                                    'question_text',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Tuliskan pertanyaan soal..."
                                            className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
                                        />
                                    </div>

                                    <div className="grid gap-3 sm:grid-cols-2">
                                        {(['a', 'b', 'c', 'd'] as const).map(
                                            (opt) => (
                                                <div
                                                    key={opt}
                                                    className="grid gap-1"
                                                >
                                                    <Label className="uppercase">
                                                        Pilihan {opt}
                                                    </Label>
                                                    <Input
                                                        required
                                                        value={
                                                            q[`option_${opt}`]
                                                        }
                                                        onChange={(e) =>
                                                            updateQuestion(
                                                                idx,
                                                                `option_${opt}`,
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder={`Jawaban ${opt.toUpperCase()}`}
                                                    />
                                                </div>
                                            ),
                                        )}
                                    </div>

                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <div className="grid gap-1">
                                            <Label>Kunci Jawaban Benar</Label>
                                            <Select
                                                value={q.correct_option}
                                                onValueChange={(v) =>
                                                    updateQuestion(
                                                        idx,
                                                        'correct_option',
                                                        v as
                                                            | 'a'
                                                            | 'b'
                                                            | 'c'
                                                            | 'd',
                                                    )
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="a">
                                                        Pilihan A
                                                    </SelectItem>
                                                    <SelectItem value="b">
                                                        Pilihan B
                                                    </SelectItem>
                                                    <SelectItem value="c">
                                                        Pilihan C
                                                    </SelectItem>
                                                    <SelectItem value="d">
                                                        Pilihan D
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="grid gap-1">
                                            <Label>Bobot Poin</Label>
                                            <div className="flex h-9 items-center rounded-md border border-input bg-slate-50 px-3 text-sm font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                                                {pointsForQuestion(
                                                    idx,
                                                    questionCount,
                                                )}{' '}
                                                poin
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    <div className="flex items-center gap-3">
                        <Button
                            type="submit"
                            disabled={processing}
                            className="bg-[#168a53] text-white hover:bg-[#137546]"
                        >
                            {processing && <Spinner />}
                            Simpan & Publikasikan Kuis
                        </Button>
                        <Button variant="ghost" asChild>
                            <Link href={teacherQuizzes.index()}>Batal</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

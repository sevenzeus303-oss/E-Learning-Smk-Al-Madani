import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import studentClassrooms from '@/routes/student/classrooms';

type RowType = 'subject' | 'break' | 'event' | 'empty';

type ScheduleRow = {
    number: number;
    time: string;
    subject: string | null;
    teacher: string | null;
    type: RowType;
    rowspan: number;
};

type ScheduleDay = {
    day: string;
    rows: ScheduleRow[];
};

type Props = {
    classCode: string | null;
    student: {
        name: string;
        identity_number: string | null;
    };
    days: ScheduleDay[];
    academicYear: string;
    semester: string;
    printedAt: string;
    homeroomTeacher: string | null;
};

export default function StudentSchedulePrint({
    classCode,
    student,
    days,
    academicYear,
    semester,
    printedAt,
    homeroomTeacher,
}: Props) {
    return (
        <>
            <Head title="Cetak Jadwal Pelajaran | Sistem Absensi SMKS Al-Madani" />

            <style>{`
                @page {
                    size: A4 portrait;
                    margin: 12mm;
                }

                @media print {
                    body {
                        background: #ffffff !important;
                    }

                    .print-sheet {
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                    }

                    .break-inside-avoid {
                        break-inside: avoid;
                        page-break-inside: avoid;
                    }
                }
            `}</style>

            <div className="min-h-screen bg-slate-100 p-4 sm:p-8">
                <div className="mx-auto mb-4 flex max-w-[210mm] flex-wrap items-center justify-between gap-2 print:hidden">
                    <Button variant="outline" asChild>
                        <Link href={studentClassrooms.index()}>
                            <ArrowLeft className="mr-1.5 size-4" />
                            Kembali ke Jadwal
                        </Link>
                    </Button>

                    <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500">
                            Gunakan A4 Portrait. Pilih &quot;Save as PDF&quot;
                            untuk menyimpan.
                        </span>
                        <Button onClick={() => window.print()}>
                            <Printer className="mr-1.5 size-4" />
                            Cetak / Simpan PDF
                        </Button>
                    </div>
                </div>

                <div className="print-sheet mx-auto max-w-[210mm] bg-white p-8 text-black shadow-sm print:max-w-none print:p-0 print:shadow-none">
                    <header className="border-b-2 border-slate-800 pb-3 text-center">
                        <h1 className="text-lg font-extrabold tracking-wide uppercase">
                            SMKS Al-Madani
                        </h1>
                        <h2 className="mt-0.5 text-base font-bold uppercase">
                            Jadwal Pelajaran
                        </h2>
                        <p className="mt-1 text-xs">
                            Tahun Pelajaran {academicYear} — Semester {semester}
                        </p>
                    </header>

                    <div className="mt-4 flex flex-wrap items-end justify-between gap-2 text-xs">
                        <div className="space-y-0.5">
                            <div>
                                <span className="inline-block w-20 font-semibold">
                                    Nama
                                </span>
                                : {student.name}
                            </div>
                            <div>
                                <span className="inline-block w-20 font-semibold">
                                    NIS
                                </span>
                                : {student.identity_number ?? '-'}
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-sm font-extrabold">
                                KELAS {classCode ?? '-'}
                            </div>
                            <div>Wali Kelas: {homeroomTeacher ?? '-'}</div>
                        </div>
                    </div>

                    {classCode === null ? (
                        <p className="mt-8 rounded border border-dashed border-slate-400 p-6 text-center text-sm">
                            Kelas Anda belum ditentukan. Hubungi wali kelas atau
                            admin sekolah.
                        </p>
                    ) : (
                        <table className="mt-4 w-full border-collapse border border-slate-800 text-[11px]">
                            <thead>
                                <tr className="bg-slate-200 text-center">
                                    <th className="w-14 border border-slate-800 px-1 py-1.5 font-bold">
                                        JAM KE
                                    </th>
                                    <th className="w-36 border border-slate-800 px-1 py-1.5 font-bold">
                                        WAKTU
                                    </th>
                                    <th className="border border-slate-800 px-2 py-1.5 font-bold">
                                        MATA PELAJARAN
                                    </th>
                                    <th className="w-56 border border-slate-800 px-2 py-1.5 font-bold">
                                        GURU
                                    </th>
                                </tr>
                            </thead>

                            {days.map((day) => (
                                <tbody key={day.day}>
                                    <tr className="break-inside-avoid">
                                        <td
                                            colSpan={4}
                                            className="border border-slate-800 bg-slate-100 px-2 py-1 text-center text-xs font-extrabold tracking-wide uppercase"
                                        >
                                            {day.day}
                                        </td>
                                    </tr>

                                    {day.rows.map((row) =>
                                        row.type === 'subject' ? (
                                            row.rowspan > 0 ? (
                                                <tr
                                                    key={`${day.day}-${row.number}`}
                                                    className="break-inside-avoid"
                                                >
                                                    <td className="border border-slate-800 px-1 py-1 text-center">
                                                        {row.number}
                                                    </td>
                                                    <td className="border border-slate-800 px-1 py-1 text-center whitespace-nowrap">
                                                        {row.time}
                                                    </td>
                                                    <td
                                                        rowSpan={row.rowspan}
                                                        className="border border-slate-800 px-2 py-1 font-semibold"
                                                    >
                                                        {row.subject}
                                                    </td>
                                                    <td
                                                        rowSpan={row.rowspan}
                                                        className="border border-slate-800 px-2 py-1"
                                                    >
                                                        {row.teacher}
                                                    </td>
                                                </tr>
                                            ) : null
                                        ) : (
                                            <tr
                                                key={`${day.day}-${row.number}`}
                                                className="break-inside-avoid"
                                            >
                                                <td className="border border-slate-800 px-1 py-1 text-center">
                                                    {row.number}
                                                </td>
                                                <td className="border border-slate-800 px-1 py-1 text-center whitespace-nowrap">
                                                    {row.time}
                                                </td>
                                                <td
                                                    colSpan={2}
                                                    className={`border border-slate-800 px-2 py-1 text-center ${
                                                        row.type === 'break'
                                                            ? 'italic'
                                                            : ''
                                                    }`}
                                                >
                                                    {row.subject ?? '-'}
                                                </td>
                                            </tr>
                                        ),
                                    )}
                                </tbody>
                            ))}
                        </table>
                    )}

                    <footer className="mt-8 flex flex-wrap items-start justify-between gap-6 text-xs">
                        <div className="text-slate-500">
                            Dicetak dari Sistem Absensi SMKS Al-Madani
                        </div>
                        <div className="min-w-56 text-center">
                            <div>Pontianak, {printedAt}</div>
                            <div>Wali Kelas</div>
                            <div className="h-16" />
                            <div className="font-bold">
                                {homeroomTeacher ??
                                    '................................'}
                            </div>
                        </div>
                    </footer>
                </div>
            </div>
        </>
    );
}

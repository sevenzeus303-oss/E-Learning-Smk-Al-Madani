import { Head, router } from '@inertiajs/react';
import { ClipboardCheck } from 'lucide-react';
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
import { dashboard } from '@/routes';
import studentAttendance from '@/routes/student/attendance';
import {
    ATTENDANCE_STATUS_BADGE_CLASSES,
    ATTENDANCE_STATUS_LABELS,
    formatDateOnly,
    formatDateTime,
} from '@/types/elearning';
import type { AttendanceSessionItem } from '@/types/elearning';

type CheckInChoice = 'present' | 'excused' | 'sick';

type Props = {
    activeSessions: AttendanceSessionItem[];
    historySessions: AttendanceSessionItem[];
};

export default function StudentAttendanceIndex({
    activeSessions,
    historySessions,
}: Props) {
    const [selectedStatus, setSelectedStatus] = useState<
        Record<number, CheckInChoice>
    >({});
    const [notesMap, setNotesMap] = useState<Record<number, string>>({});
    const [submittingId, setSubmittingId] = useState<number | null>(null);

    const handleCheckIn = (sessionId: number) => {
        const status = selectedStatus[sessionId] ?? 'present';
        const notes = notesMap[sessionId] ?? '';

        setSubmittingId(sessionId);
        router.post(
            studentAttendance.checkIn.url(sessionId),
            { status, notes },
            {
                preserveScroll: true,
                onFinish: () => setSubmittingId(null),
            },
        );
    };

    return (
        <>
            <Head title="Absensi (Siswa)" />
            <div className="flex flex-1 flex-col gap-6 p-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Absensi Saya
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Lakukan absensi pada sesi yang sedang dibuka oleh guru
                        dan pantau riwayat kehadiran Anda.
                    </p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <ClipboardCheck className="size-5 text-primary" />
                            Sesi Absensi Aktif
                        </CardTitle>
                        <CardDescription>
                            Pilih status kehadiran (Hadir, Izin, atau Sakit)
                            lalu klik Kirim Absensi.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {activeSessions.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                                Saat ini tidak ada sesi absensi yang sedang
                                dibuka.
                            </p>
                        ) : (
                            <div className="space-y-4">
                                {activeSessions.map((session) => {
                                    const currentChoice =
                                        selectedStatus[session.id] ?? 'present';
                                    const alreadyMarkedByTeacher =
                                        session.my_record?.marked_by ===
                                        'teacher';

                                    return (
                                        <div
                                            key={session.id}
                                            className="rounded-lg border p-4"
                                        >
                                            <div className="flex flex-wrap items-start justify-between gap-3">
                                                <div>
                                                    <div className="font-semibold">
                                                        {session.title}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {
                                                            session.classroom
                                                                ?.name
                                                        }{' '}
                                                        •{' '}
                                                        {formatDateOnly(
                                                            session.session_date,
                                                        )}
                                                        {session.closes_at
                                                            ? ` • Tutup: ${formatDateTime(session.closes_at)}`
                                                            : ''}
                                                    </div>
                                                </div>

                                                {session.my_record && (
                                                    <span
                                                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${ATTENDANCE_STATUS_BADGE_CLASSES[session.my_record.status]}`}
                                                    >
                                                        Tercatat:{' '}
                                                        {
                                                            ATTENDANCE_STATUS_LABELS[
                                                                session
                                                                    .my_record
                                                                    .status
                                                            ]
                                                        }
                                                    </span>
                                                )}
                                            </div>

                                            {alreadyMarkedByTeacher ? (
                                                <p className="mt-3 text-xs text-muted-foreground">
                                                    Kehadiran Anda pada sesi ini
                                                    telah dicatat langsung oleh
                                                    guru.
                                                </p>
                                            ) : (
                                                <div className="mt-4 flex flex-wrap items-center gap-3">
                                                    <div className="flex gap-1.5">
                                                        {(
                                                            [
                                                                'present',
                                                                'excused',
                                                                'sick',
                                                            ] as CheckInChoice[]
                                                        ).map((choice) => (
                                                            <button
                                                                key={choice}
                                                                type="button"
                                                                onClick={() =>
                                                                    setSelectedStatus(
                                                                        (
                                                                            prev,
                                                                        ) => ({
                                                                            ...prev,
                                                                            [session.id]:
                                                                                choice,
                                                                        }),
                                                                    )
                                                                }
                                                                className={`rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                                                                    currentChoice ===
                                                                    choice
                                                                        ? 'border-primary bg-primary text-primary-foreground'
                                                                        : 'border-input bg-background hover:bg-accent'
                                                                }`}
                                                            >
                                                                {
                                                                    ATTENDANCE_STATUS_LABELS[
                                                                        choice
                                                                    ]
                                                                }
                                                            </button>
                                                        ))}
                                                    </div>

                                                    <Input
                                                        value={
                                                            notesMap[
                                                                session.id
                                                            ] ?? ''
                                                        }
                                                        onChange={(e) =>
                                                            setNotesMap(
                                                                (prev) => ({
                                                                    ...prev,
                                                                    [session.id]:
                                                                        e.target
                                                                            .value,
                                                                }),
                                                            )
                                                        }
                                                        placeholder="Keterangan (opsional, misal alasan izin/sakit)"
                                                        className="h-8 max-w-xs"
                                                    />

                                                    <Button
                                                        size="sm"
                                                        disabled={
                                                            submittingId ===
                                                            session.id
                                                        }
                                                        onClick={() =>
                                                            handleCheckIn(
                                                                session.id,
                                                            )
                                                        }
                                                    >
                                                        {session.my_record
                                                            ? 'Perbarui Absensi'
                                                            : 'Kirim Absensi'}
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Riwayat Absensi</CardTitle>
                        <CardDescription>
                            Seluruh sesi absensi dari kelas yang Anda ikuti
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {historySessions.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                                Belum ada riwayat sesi absensi.
                            </p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="border-b text-xs text-muted-foreground uppercase">
                                        <tr>
                                            <th className="py-3 pr-4">
                                                Pertemuan
                                            </th>
                                            <th className="py-3 pr-4">Kelas</th>
                                            <th className="py-3 pr-4">
                                                Tanggal
                                            </th>
                                            <th className="py-3 pr-4">
                                                Status
                                            </th>
                                            <th className="py-3">Catatan</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {historySessions.map((session) => (
                                            <tr key={session.id}>
                                                <td className="py-3 pr-4 font-medium">
                                                    {session.title}
                                                </td>
                                                <td className="py-3 pr-4 text-muted-foreground">
                                                    {session.classroom?.name}
                                                </td>
                                                <td className="py-3 pr-4 text-muted-foreground">
                                                    {formatDateOnly(
                                                        session.session_date,
                                                    )}
                                                </td>
                                                <td className="py-3 pr-4">
                                                    {session.my_record ? (
                                                        <span
                                                            className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${ATTENDANCE_STATUS_BADGE_CLASSES[session.my_record.status]}`}
                                                        >
                                                            {
                                                                ATTENDANCE_STATUS_LABELS[
                                                                    session
                                                                        .my_record
                                                                        .status
                                                                ]
                                                            }
                                                        </span>
                                                    ) : (
                                                        <Badge variant="outline">
                                                            Belum Tercatat
                                                        </Badge>
                                                    )}
                                                </td>
                                                <td className="py-3 text-muted-foreground">
                                                    {session.my_record?.notes ??
                                                        '-'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

StudentAttendanceIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Absensi', href: studentAttendance.index() },
    ],
};

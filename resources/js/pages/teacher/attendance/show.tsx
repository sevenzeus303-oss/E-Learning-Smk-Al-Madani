import { Head, router, useForm } from '@inertiajs/react';
import { CheckCheck, Lock, Unlock } from 'lucide-react';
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
import { Spinner } from '@/components/ui/spinner';
import { dashboard } from '@/routes';
import teacherAttendance from '@/routes/teacher/attendance';
import {
    ATTENDANCE_STATUS_BADGE_CLASSES,
    ATTENDANCE_STATUS_LABELS,
    formatDateOnly,
    formatDateTime,
} from '@/types/elearning';
import type {
    AttendanceRecordItem,
    AttendanceSessionItem,
    AttendanceStatus,
    StudentSummary,
} from '@/types/elearning';

type RosterItem = {
    student: StudentSummary;
    record: AttendanceRecordItem | null;
};

type Props = {
    session: AttendanceSessionItem;
    roster: RosterItem[];
};

type RecordDraft = {
    student_id: number;
    status: AttendanceStatus;
    notes: string;
};

const STATUS_OPTIONS: AttendanceStatus[] = [
    'present',
    'late',
    'excused',
    'sick',
    'absent',
];

export default function TeacherAttendanceShow({ session, roster }: Props) {
    const initialDrafts: RecordDraft[] = roster.map((item) => ({
        student_id: item.student.id,
        status: item.record?.status ?? 'present',
        notes: item.record?.notes ?? '',
    }));

    const { data, setData, post, processing } = useForm<{
        records: RecordDraft[];
    }>({
        records: initialDrafts,
    });

    const [toggling, setToggling] = useState(false);

    const updateStudentStatus = (
        studentId: number,
        status: AttendanceStatus,
    ) => {
        setData(
            'records',
            data.records.map((r) =>
                r.student_id === studentId ? { ...r, status } : r,
            ),
        );
    };

    const updateStudentNotes = (studentId: number, notes: string) => {
        setData(
            'records',
            data.records.map((r) =>
                r.student_id === studentId ? { ...r, notes } : r,
            ),
        );
    };

    const markAllPresent = () => {
        setData(
            'records',
            data.records.map((r) => ({ ...r, status: 'present' })),
        );
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        post(teacherAttendance.mark.url(session.id), {
            preserveScroll: true,
        });
    };

    const handleToggle = () => {
        setToggling(true);
        router.patch(
            teacherAttendance.toggle.url(session.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => setToggling(false),
            },
        );
    };

    return (
        <>
            <Head title={`Absensi - ${session.title}`} />
            <div className="flex flex-1 flex-col gap-6 p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-2xl font-bold tracking-tight">
                                {session.title}
                            </h1>
                            <Badge
                                variant={
                                    session.is_open ? 'default' : 'secondary'
                                }
                            >
                                {session.is_open
                                    ? 'Sesi Dibuka'
                                    : 'Sesi Ditutup'}
                            </Badge>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {session.classroom?.name} •{' '}
                            {formatDateOnly(session.session_date)}
                            {session.notes ? ` — ${session.notes}` : ''}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleToggle}
                            disabled={toggling}
                        >
                            {session.is_open ? (
                                <>
                                    <Lock className="mr-2 size-4" />
                                    Tutup Sesi Absensi
                                </>
                            ) : (
                                <>
                                    <Unlock className="mr-2 size-4" />
                                    Buka Kembali Sesi
                                </>
                            )}
                        </Button>
                    </div>
                </div>

                <Card>
                    <form onSubmit={handleSave}>
                        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
                            <div>
                                <CardTitle>Daftar Kehadiran Siswa</CardTitle>
                                <CardDescription>
                                    Anda dapat menandai status kehadiran tiap
                                    siswa atau meninjau absensi mandiri siswa.
                                </CardDescription>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={markAllPresent}
                                    disabled={roster.length === 0}
                                >
                                    <CheckCheck className="mr-2 size-4" />
                                    Tandai Semua Hadir
                                </Button>
                                <Button
                                    type="submit"
                                    size="sm"
                                    disabled={processing || roster.length === 0}
                                >
                                    {processing && <Spinner />}
                                    Simpan Absensi
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            {roster.length === 0 ? (
                                <p className="py-6 text-center text-sm text-muted-foreground">
                                    Belum ada siswa yang bergabung di kelas ini.
                                </p>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead className="border-b text-xs text-muted-foreground uppercase">
                                            <tr>
                                                <th className="py-3 pr-4">
                                                    Siswa
                                                </th>
                                                <th className="py-3 pr-4">
                                                    Status Terakhir
                                                </th>
                                                <th className="py-3 pr-4">
                                                    Ubah Status Kehadiran
                                                </th>
                                                <th className="py-3">
                                                    Catatan
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {roster.map((item) => {
                                                const draft = data.records.find(
                                                    (r) =>
                                                        r.student_id ===
                                                        item.student.id,
                                                );
                                                return (
                                                    <tr
                                                        key={item.student.id}
                                                        className="align-top"
                                                    >
                                                        <td className="py-3 pr-4">
                                                            <div className="font-medium">
                                                                {
                                                                    item.student
                                                                        .name
                                                                }
                                                            </div>
                                                            <div className="text-xs text-muted-foreground">
                                                                {item.student
                                                                    .identity_number
                                                                    ? `NIS: ${item.student.identity_number}`
                                                                    : item
                                                                          .student
                                                                          .email}
                                                            </div>
                                                        </td>
                                                        <td className="py-3 pr-4">
                                                            {item.record ? (
                                                                <div className="space-y-1">
                                                                    <span
                                                                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${ATTENDANCE_STATUS_BADGE_CLASSES[item.record.status]}`}
                                                                    >
                                                                        {
                                                                            ATTENDANCE_STATUS_LABELS[
                                                                                item
                                                                                    .record
                                                                                    .status
                                                                            ]
                                                                        }
                                                                    </span>
                                                                    <div className="text-[11px] text-muted-foreground">
                                                                        Oleh:{' '}
                                                                        {item
                                                                            .record
                                                                            .marked_by ===
                                                                        'teacher'
                                                                            ? 'Guru'
                                                                            : 'Siswa'}{' '}
                                                                        •{' '}
                                                                        {formatDateTime(
                                                                            item
                                                                                .record
                                                                                .checked_in_at,
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <Badge variant="outline">
                                                                    Belum Absen
                                                                </Badge>
                                                            )}
                                                        </td>
                                                        <td className="py-3 pr-4">
                                                            <div className="flex flex-wrap gap-1.5">
                                                                {STATUS_OPTIONS.map(
                                                                    (
                                                                        status,
                                                                    ) => (
                                                                        <button
                                                                            key={
                                                                                status
                                                                            }
                                                                            type="button"
                                                                            onClick={() =>
                                                                                updateStudentStatus(
                                                                                    item
                                                                                        .student
                                                                                        .id,
                                                                                    status,
                                                                                )
                                                                            }
                                                                            className={`rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                                                                                draft?.status ===
                                                                                status
                                                                                    ? 'border-primary bg-primary text-primary-foreground'
                                                                                    : 'border-input bg-background hover:bg-accent'
                                                                            }`}
                                                                        >
                                                                            {
                                                                                ATTENDANCE_STATUS_LABELS[
                                                                                    status
                                                                                ]
                                                                            }
                                                                        </button>
                                                                    ),
                                                                )}
                                                            </div>
                                                        </td>
                                                        <td className="py-3">
                                                            <Input
                                                                value={
                                                                    draft?.notes ??
                                                                    ''
                                                                }
                                                                onChange={(e) =>
                                                                    updateStudentNotes(
                                                                        item
                                                                            .student
                                                                            .id,
                                                                        e.target
                                                                            .value,
                                                                    )
                                                                }
                                                                placeholder="Catatan (opsional)"
                                                                className="h-8 min-w-[180px]"
                                                            />
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </CardContent>
                    </form>
                </Card>
            </div>
        </>
    );
}

TeacherAttendanceShow.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Absensi Siswa', href: teacherAttendance.index() },
        { title: 'Isi Absensi', href: '#' },
    ],
};

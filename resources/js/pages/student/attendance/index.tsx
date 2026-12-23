import { Head, usePage } from '@inertiajs/react';
import { CheckCircle2, Clock } from 'lucide-react';
import { NisBarcodeCard } from '@/components/nis-barcode';
import { Badge } from '@/components/ui/badge';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { dashboard } from '@/routes';
import studentAttendance from '@/routes/student/attendance';
import {
    ATTENDANCE_STATUS_BADGE_CLASSES,
    ATTENDANCE_STATUS_LABELS,
    formatDateOnly,
    formatDateTime,
} from '@/types/elearning';
import type { AttendanceSessionItem } from '@/types/elearning';

type Props = {
    classCode: string | null;
    todaySession: AttendanceSessionItem | null;
    historySessions: AttendanceSessionItem[];
};

export default function StudentAttendanceIndex({
    classCode,
    todaySession,
    historySessions,
}: Props) {
    const { auth } = usePage().props;
    const user = auth.user;

    return (
        <>
            <Head title="Barcode & Riwayat Absensi | SMKS Al-Madani" />
            <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
                <div>
                    <h1 className="text-xl font-extrabold tracking-tight text-slate-800 sm:text-2xl dark:text-white">
                        Barcode & Riwayat Absensi
                    </h1>
                    <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                        Tunjukkan barcode NIS Anda kepada guru untuk di-scan
                        menggunakan kamera. Pencatatan absensi hanya dilakukan
                        oleh guru.
                    </p>
                </div>

                <NisBarcodeCard
                    nis={user?.identity_number}
                    studentName={user?.name ?? 'Siswa'}
                    classCode={classCode}
                />

                {/* Today's Status Info */}
                <div
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-4 text-xs sm:text-sm ${
                        todaySession?.my_record
                            ? 'border-emerald-200 bg-emerald-50/80 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200'
                            : 'border-blue-200 bg-[#eef4ff]/70 text-slate-800 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-100'
                    }`}
                >
                    <div className="flex items-center gap-3">
                        {todaySession?.my_record ? (
                            <CheckCircle2 className="size-5 shrink-0 text-emerald-600" />
                        ) : (
                            <Clock className="size-5 shrink-0 text-[#1e40af]" />
                        )}
                        <div>
                            <div className="font-bold">
                                {todaySession
                                    ? `Sesi Hari Ini: ${todaySession.title}`
                                    : 'Belum Ada Sesi Absensi Dibuka Hari Ini'}
                            </div>
                            <div className="mt-0.5 text-xs opacity-80">
                                {todaySession?.my_record
                                    ? `Kehadiran Anda sudah dicatat oleh ${todaySession.teacher?.name ?? 'Guru'} pada ${formatDateTime(todaySession.my_record.checked_in_at)}.`
                                    : todaySession
                                      ? 'Silakan tunjukkan barcode NIS di atas kepada guru untuk di-scan.'
                                      : 'Tunggu guru kelas membuka sesi absensi harian lalu tunjukkan barcode NIS Anda.'}
                            </div>
                        </div>
                    </div>

                    {todaySession?.my_record && (
                        <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${ATTENDANCE_STATUS_BADGE_CLASSES[todaySession.my_record.status]}`}
                        >
                            {
                                ATTENDANCE_STATUS_LABELS[
                                    todaySession.my_record.status
                                ]
                            }
                        </span>
                    )}
                </div>

                {/* Read-only Attendance History */}
                <Card>
                    <CardHeader>
                        <CardTitle>Riwayat Kehadiran Saya</CardTitle>
                        <CardDescription>
                            Rekap kehadiran dari seluruh sesi absensi kelas Anda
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
                                                Pertemuan / Sesi
                                            </th>
                                            <th className="py-3 pr-4">Kelas</th>
                                            <th className="py-3 pr-4">
                                                Tanggal
                                            </th>
                                            <th className="py-3 pr-4">
                                                Status
                                            </th>
                                            <th className="py-3 pr-4">
                                                Waktu Scan
                                            </th>
                                            <th className="py-3">Catatan</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {historySessions.map((session) => (
                                            <tr key={session.id}>
                                                <td className="py-3 pr-4 font-medium">
                                                    <div>{session.title}</div>
                                                    {session.teacher?.name && (
                                                        <div className="text-[11px] text-muted-foreground">
                                                            Oleh:{' '}
                                                            {
                                                                session.teacher
                                                                    .name
                                                            }
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="py-3 pr-4 text-muted-foreground">
                                                    {session.class_code ?? '-'}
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
                                                            Belum Di-scan
                                                        </Badge>
                                                    )}
                                                </td>
                                                <td className="py-3 pr-4 text-xs text-muted-foreground">
                                                    {formatDateTime(
                                                        session.my_record
                                                            ?.checked_in_at,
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
        { title: 'Barcode & Absensi', href: studentAttendance.index() },
    ],
};

import { Maximize2, Printer, ScanBarcode } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { encodeCode128 } from '@/lib/code128';

type NisBarcodeCardProps = {
    nis: string | null | undefined;
    studentName: string;
    classCode?: string | null;
    compact?: boolean;
};

function BarcodeSvg({
    value,
    barHeight = 84,
    className = 'w-full max-w-md',
}: {
    value: string;
    barHeight?: number;
    className?: string;
}) {
    const encoded = useMemo(() => encodeCode128(value, 14), [value]);

    if (encoded.bars.length === 0) {
        return null;
    }

    return (
        <svg
            viewBox={`0 0 ${encoded.totalModules} ${barHeight}`}
            className={className}
            role="img"
            aria-label={`Barcode NIS ${value}`}
            shapeRendering="crispEdges"
        >
            <rect
                x={0}
                y={0}
                width={encoded.totalModules}
                height={barHeight}
                fill="#ffffff"
            />
            {encoded.bars.map((bar) => (
                <rect
                    key={bar.x}
                    x={bar.x}
                    y={6}
                    width={bar.width}
                    height={barHeight - 12}
                    fill="#000000"
                />
            ))}
        </svg>
    );
}

export function NisBarcodeCard({
    nis,
    studentName,
    classCode,
    compact = false,
}: NisBarcodeCardProps) {
    const [fullscreenOpen, setFullscreenOpen] = useState(false);
    const cleanNis = nis?.trim() ?? '';

    const handlePrintCard = () => {
        if (!cleanNis) {
            return;
        }
        window.print();
    };

    if (!cleanNis) {
        return (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
                NIS akun Anda belum terdaftar. Hubungi admin sekolah atau wali
                kelas untuk melengkapi NIS agar barcode absensi dapat dibuat.
            </div>
        );
    }

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#eef4ff] text-[#1e40af] dark:bg-blue-950/60 dark:text-blue-300">
                        <ScanBarcode className="size-5" />
                    </span>
                    <div>
                        <h2 className="text-sm font-bold text-slate-800 sm:text-base dark:text-white">
                            Kartu Barcode Absensi Siswa
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Tunjukkan barcode NIS ini kepada guru untuk di-scan
                            menggunakan kamera.
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 print:hidden">
                    <Dialog
                        open={fullscreenOpen}
                        onOpenChange={setFullscreenOpen}
                    >
                        <DialogTrigger asChild>
                            <Button
                                type="button"
                                size="sm"
                                className="bg-[#1e40af] text-white hover:bg-[#1e3a8a]"
                            >
                                <Maximize2 className="mr-1.5 size-3.5" />
                                Perbesar untuk Scan
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-lg bg-white text-slate-900">
                            <DialogHeader>
                                <DialogTitle className="text-center text-lg font-extrabold text-slate-900">
                                    Barcode Absensi Siswa
                                </DialogTitle>
                                <DialogDescription className="text-center text-xs text-slate-500">
                                    Arahkan layar ini ke kamera guru dengan
                                    kecerahan layar yang cukup.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="my-2 flex flex-col items-center rounded-2xl border-2 border-slate-200 bg-white p-6">
                                <div className="text-center">
                                    <div className="text-xs font-bold tracking-wider text-[#1e40af] uppercase">
                                        SMKS Al-Madani
                                    </div>
                                    <div className="mt-1 text-base font-extrabold text-slate-900 uppercase">
                                        {studentName}
                                    </div>
                                    {classCode && (
                                        <div className="mt-0.5 text-xs font-semibold text-slate-500">
                                            Kelas {classCode}
                                        </div>
                                    )}
                                </div>

                                <div className="mt-5 w-full rounded-xl bg-white p-2">
                                    <BarcodeSvg
                                        value={cleanNis}
                                        barHeight={110}
                                        className="mx-auto w-full max-w-md"
                                    />
                                </div>

                                <div className="mt-2 font-mono text-2xl font-extrabold tracking-[0.28em] text-slate-900">
                                    {cleanNis}
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>

                    {!compact && (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handlePrintCard}
                        >
                            <Printer className="mr-1.5 size-3.5" />
                            Cetak Kartu
                        </Button>
                    )}
                </div>
            </div>

            <div className="mt-4 flex flex-col items-center rounded-2xl border border-slate-200 bg-white px-4 py-5 text-slate-900 shadow-2xs">
                <div className="flex flex-wrap items-center justify-center gap-2 text-center text-xs">
                    <span className="font-extrabold text-slate-900 uppercase">
                        {studentName}
                    </span>
                    {classCode && (
                        <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-[#1e40af]">
                            Kelas {classCode}
                        </span>
                    )}
                </div>

                <div className="mt-3 w-full max-w-sm bg-white">
                    <BarcodeSvg
                        value={cleanNis}
                        barHeight={compact ? 74 : 92}
                        className="mx-auto w-full"
                    />
                </div>

                <div className="mt-1 font-mono text-lg font-extrabold tracking-[0.25em] text-slate-900">
                    {cleanNis}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500">
                    NIS Siswa • Barcode Code-128
                </div>
            </div>
        </div>
    );
}

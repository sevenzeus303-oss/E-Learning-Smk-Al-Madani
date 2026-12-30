import { ChevronDown, ChevronUp, Palette } from 'lucide-react';
import { useState } from 'react';
import {
    SPECIAL_ACTIVITY_THEMES,
    TEACHER_SCHEDULE_THEMES,
    type ScheduleColorTheme,
} from '@/lib/schedule-theme';

function LegendPill({ item }: { item: ScheduleColorTheme }) {
    return (
        <div className="flex items-center gap-2.5 rounded-xl border border-slate-200/90 bg-slate-50/70 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/50">
            <span
                className={`size-4 shrink-0 rounded-md ${item.swatchRingClass}`}
                style={{ backgroundColor: item.hex }}
                title={item.hex}
            />
            <div className="min-w-0 flex-1 leading-tight">
                <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-100">
                    <span className="truncate">{item.label}</span>
                    <span className="shrink-0 rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-[10px] text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                        {item.code === 'BL' ? 'BL/BK' : item.code}
                    </span>
                </div>
                <div className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {item.subjectsHint}
                </div>
            </div>
        </div>
    );
}

export function ScheduleColorLegend() {
    const [expanded, setExpanded] = useState(false);

    return (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                aria-expanded={expanded}
                className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-slate-50/80 sm:px-5 dark:hover:bg-slate-800/40"
            >
                <div className="flex items-center gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#1e40af] dark:bg-blue-950/70 dark:text-blue-300">
                        <Palette className="size-4" />
                    </span>
                    <div>
                        <div className="text-xs font-bold text-slate-800 sm:text-sm dark:text-white">
                            Legenda Kode Warna Jadwal Resmi SMKS Al-Madani
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Pewarnaan kartu mengikuti standar dokumen jadwal
                            resmi sekolah berdasarkan guru pengampu & kegiatan.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <div className="hidden items-center -space-x-1 sm:flex">
                        {TEACHER_SCHEDULE_THEMES.slice(0, 8).map((item) => (
                            <span
                                key={item.key}
                                className={`size-3.5 rounded-full ${item.swatchRingClass}`}
                                style={{ backgroundColor: item.hex }}
                            />
                        ))}
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {expanded ? (
                            <>
                                Tutup Legenda
                                <ChevronUp className="size-3.5" />
                            </>
                        ) : (
                            <>
                                Lihat Legenda
                                <ChevronDown className="size-3.5" />
                            </>
                        )}
                    </span>
                </div>
            </button>

            {expanded && (
                <div className="space-y-4 border-t border-slate-100 px-4 pt-3 pb-4 sm:px-5 dark:border-slate-800">
                    <div>
                        <div className="mb-2 text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                            Guru Pengampu Mata Pelajaran
                        </div>
                        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                            {TEACHER_SCHEDULE_THEMES.map((item) => (
                                <LegendPill key={item.key} item={item} />
                            ))}
                        </div>
                    </div>

                    <div>
                        <div className="mb-2 text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                            Kegiatan & Mata Pelajaran Pilihan Khusus
                        </div>
                        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                            {SPECIAL_ACTIVITY_THEMES.map((item) => (
                                <LegendPill key={item.key} item={item} />
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

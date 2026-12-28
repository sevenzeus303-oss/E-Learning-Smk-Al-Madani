export type ScheduleColorTheme = {
    key: string;
    code: string;
    label: string;
    subjectsHint: string;
    category: 'teacher' | 'activity' | 'default';
    /** Official hex color from Jadwal Pelajaran Ganjil 2627 (2).xlsx */
    hex: string;
    /** Pill badge classes for teacher/activity color indicator (high contrast in light & dark mode) */
    badgeClass: string;
    /** Swatch dot ring class so light (#FFFF00, #66FF33, #FBE5D6) and dark (#3F3F46) swatches remain sharp */
    swatchRingClass: string;
    /** Tinted icon container classes */
    iconBoxClass: string;
};

export const TEACHER_SCHEDULE_THEMES: ScheduleColorTheme[] = [
    {
        key: 'PC',
        code: 'PC',
        label: 'Ponco Prasetyo',
        subjectsHint: 'B. Indonesia / PKK',
        category: 'teacher',
        hex: '#00B0F0',
        badgeClass:
            'border-sky-300 bg-sky-50 text-sky-900 dark:border-sky-700 dark:bg-sky-950/75 dark:text-sky-200',
        swatchRingClass: 'ring-1 ring-sky-700/30 dark:ring-white/25',
        iconBoxClass:
            'border border-sky-200/90 bg-sky-50 text-sky-700 dark:border-sky-800/70 dark:bg-sky-950/75 dark:text-sky-300',
    },
    {
        key: 'VK',
        code: 'VK',
        label: 'Fiki Widiyanti',
        subjectsHint: 'B. Inggris / Conversation',
        category: 'teacher',
        hex: '#9DC3E6',
        badgeClass:
            'border-blue-300 bg-blue-50 text-blue-900 dark:border-blue-700 dark:bg-blue-950/75 dark:text-blue-200',
        swatchRingClass: 'ring-1 ring-blue-700/35 dark:ring-white/25',
        iconBoxClass:
            'border border-blue-200/90 bg-blue-50 text-blue-700 dark:border-blue-800/70 dark:bg-blue-950/75 dark:text-blue-300',
    },
    {
        key: 'TH',
        code: 'TH',
        label: 'Taufik Hidayat',
        subjectsHint: 'PAIBK / Tafis',
        category: 'teacher',
        hex: '#66FF33',
        badgeClass:
            'border-emerald-400 bg-lime-50 text-emerald-900 dark:border-lime-600/80 dark:bg-lime-950/75 dark:text-lime-200',
        swatchRingClass: 'ring-1 ring-emerald-700/55 dark:ring-lime-300/45',
        iconBoxClass:
            'border border-lime-300 bg-lime-50 text-emerald-800 dark:border-lime-800/70 dark:bg-lime-950/75 dark:text-lime-300',
    },
    {
        key: 'BL',
        code: 'BL',
        label: 'Bulkaini',
        subjectsHint: 'PJOK',
        category: 'teacher',
        hex: '#00B050',
        badgeClass:
            'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/75 dark:text-emerald-200',
        swatchRingClass: 'ring-1 ring-emerald-800/30 dark:ring-white/25',
        iconBoxClass:
            'border border-emerald-200/90 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/75 dark:text-emerald-300',
    },
    {
        key: 'SM',
        code: 'SM',
        label: 'Siti Mustiani',
        subjectsHint: 'DDPK / Mulok / PKK',
        category: 'teacher',
        hex: '#FF99CC',
        badgeClass:
            'border-pink-300 bg-pink-50 text-pink-900 dark:border-pink-700 dark:bg-pink-950/75 dark:text-pink-200',
        swatchRingClass: 'ring-1 ring-pink-700/40 dark:ring-white/25',
        iconBoxClass:
            'border border-pink-200/90 bg-pink-50 text-pink-700 dark:border-pink-800/70 dark:bg-pink-950/75 dark:text-pink-300',
    },
    {
        key: 'NP',
        code: 'NP',
        label: 'Nova Pratiwi',
        subjectsHint: 'DDPK / DDBK / PKK / PKL',
        category: 'teacher',
        hex: '#C00000',
        badgeClass:
            'border-red-300 bg-red-50 text-red-900 dark:border-red-700 dark:bg-red-950/75 dark:text-red-200',
        swatchRingClass: 'ring-1 ring-red-900/30 dark:ring-white/25',
        iconBoxClass:
            'border border-red-200/90 bg-red-50 text-red-700 dark:border-red-800/70 dark:bg-red-950/75 dark:text-red-300',
    },
    {
        key: 'SL',
        code: 'SL',
        label: 'Susi Lisnasari',
        subjectsHint: 'Matematika / PKK / Seni Rupa / Seni Tari',
        category: 'teacher',
        hex: '#FF5050',
        badgeClass:
            'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-700 dark:bg-rose-950/75 dark:text-rose-200',
        swatchRingClass: 'ring-1 ring-rose-800/30 dark:ring-white/25',
        iconBoxClass:
            'border border-rose-200/90 bg-rose-50 text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/75 dark:text-rose-300',
    },
    {
        key: 'MP',
        code: 'MP',
        label: 'Maulidia Dwi Pratiwi',
        subjectsHint: 'Matematika',
        category: 'teacher',
        hex: '#FFFF00',
        badgeClass:
            'border-amber-400 bg-amber-50 text-amber-900 dark:border-yellow-600/80 dark:bg-yellow-950/75 dark:text-yellow-200',
        swatchRingClass: 'ring-1 ring-amber-600/65 dark:ring-yellow-300/50',
        iconBoxClass:
            'border border-amber-300 bg-amber-50 text-amber-800 dark:border-yellow-700/70 dark:bg-yellow-950/75 dark:text-yellow-300',
    },
    {
        key: 'MD',
        code: 'MD',
        label: 'Mauludin',
        subjectsHint: 'Desain Grafis / Konsentrasi Keahlian',
        category: 'teacher',
        hex: '#CC66FF',
        badgeClass:
            'border-purple-300 bg-purple-50 text-purple-900 dark:border-purple-700 dark:bg-purple-950/75 dark:text-purple-200',
        swatchRingClass: 'ring-1 ring-purple-800/30 dark:ring-white/25',
        iconBoxClass:
            'border border-purple-200/90 bg-purple-50 text-purple-700 dark:border-purple-800/70 dark:bg-purple-950/75 dark:text-purple-300',
    },
    {
        key: 'SY',
        code: 'SY',
        label: 'Shinta Yulisma',
        subjectsHint: 'Konsentrasi Keahlian',
        category: 'teacher',
        hex: '#CC00CC',
        badgeClass:
            'border-fuchsia-300 bg-fuchsia-50 text-fuchsia-900 dark:border-fuchsia-700 dark:bg-fuchsia-950/75 dark:text-fuchsia-200',
        swatchRingClass: 'ring-1 ring-fuchsia-800/30 dark:ring-white/25',
        iconBoxClass:
            'border border-fuchsia-200/90 bg-fuchsia-50 text-fuchsia-700 dark:border-fuchsia-800/70 dark:bg-fuchsia-950/75 dark:text-fuchsia-300',
    },
    {
        key: 'RS',
        code: 'RS',
        label: 'Reynaldi Saputra',
        subjectsHint: 'Informatika / Konsentrasi Keahlian',
        category: 'teacher',
        hex: '#767171',
        badgeClass:
            'border-stone-300 bg-stone-100 text-stone-800 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-200',
        swatchRingClass: 'ring-1 ring-stone-700/35 dark:ring-white/30',
        iconBoxClass:
            'border border-stone-200 bg-stone-100 text-stone-700 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300',
    },
    {
        key: 'WS',
        code: 'WS',
        label: 'Wery Saputra',
        subjectsHint: 'IPAS',
        category: 'teacher',
        hex: '#BF9000',
        badgeClass:
            'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/75 dark:text-amber-200',
        swatchRingClass: 'ring-1 ring-amber-800/35 dark:ring-white/25',
        iconBoxClass:
            'border border-amber-200/90 bg-amber-50 text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/75 dark:text-amber-300',
    },
    {
        key: 'MY',
        code: 'MY',
        label: 'Merliyanti',
        subjectsHint: 'PKN / Sejarah',
        category: 'teacher',
        hex: '#FBE5D6',
        badgeClass:
            'border-orange-300 bg-orange-50 text-orange-900 dark:border-orange-700/80 dark:bg-orange-950/75 dark:text-orange-200',
        swatchRingClass: 'ring-1 ring-orange-500/65 dark:ring-orange-300/50',
        iconBoxClass:
            'border border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-800/70 dark:bg-orange-950/75 dark:text-orange-300',
    },
    {
        key: 'HD',
        code: 'HD',
        label: 'Hadi / Hamid Darmadi',
        subjectsHint: 'Conversation',
        category: 'teacher',
        hex: '#FFC000',
        badgeClass:
            'border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-600/80 dark:bg-amber-950/75 dark:text-amber-200',
        swatchRingClass: 'ring-1 ring-amber-700/45 dark:ring-white/25',
        iconBoxClass:
            'border border-amber-300/90 bg-amber-50 text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/75 dark:text-amber-300',
    },
    {
        key: 'AS',
        code: 'AS',
        label: 'Anggi Susanti',
        subjectsHint: 'Bimbingan Konseling (BK)',
        category: 'teacher',
        hex: '#3F3F46',
        badgeClass:
            'border-zinc-400 bg-zinc-100 text-zinc-900 dark:border-zinc-500 dark:bg-zinc-800 dark:text-zinc-100',
        swatchRingClass: 'ring-1 ring-black/25 dark:ring-zinc-300/80',
        iconBoxClass:
            'border border-zinc-300 bg-zinc-100 text-zinc-800 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100',
    },
];

export const SPECIAL_ACTIVITY_THEMES: ScheduleColorTheme[] = [
    {
        key: 'PILIHAN',
        code: 'PIL',
        label: 'Mapel Pilihan (Koding AI & Multimedia)',
        subjectsHint: 'Informatika / Koding AI / Multimedia',
        category: 'activity',
        hex: '#CCFFCC',
        badgeClass:
            'border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/75 dark:text-emerald-200',
        swatchRingClass: 'ring-1 ring-emerald-600/60 dark:ring-emerald-300/45',
        iconBoxClass:
            'border border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/75 dark:text-emerald-300',
    },
    {
        key: 'SERKOM',
        code: 'SRK',
        label: 'Mengaji / Serkom',
        subjectsHint: 'Sertifikasi Kompetensi & Mengaji',
        category: 'activity',
        hex: '#C5E0B4',
        badgeClass:
            'border-green-400 bg-green-50 text-green-900 dark:border-green-700 dark:bg-green-950/75 dark:text-green-200',
        swatchRingClass: 'ring-1 ring-green-700/55 dark:ring-green-300/45',
        iconBoxClass:
            'border border-green-200 bg-green-50 text-green-800 dark:border-green-800/70 dark:bg-green-950/75 dark:text-green-300',
    },
    {
        key: 'PEMBINAAN',
        code: 'WAL',
        label: 'Pembinaan Wali Kelas',
        subjectsHint: 'Pembinaan Rutin Kelas',
        category: 'activity',
        hex: '#FFCCCC',
        badgeClass:
            'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-700 dark:bg-rose-950/75 dark:text-rose-200',
        swatchRingClass: 'ring-1 ring-rose-500/60 dark:ring-rose-300/45',
        iconBoxClass:
            'border border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800/70 dark:bg-rose-950/75 dark:text-rose-300',
    },
    {
        key: 'TKA',
        code: 'UKK',
        label: 'TKA / UKK',
        subjectsHint: 'Tes Kemampuan Akademik / Uji Kompetensi',
        category: 'activity',
        hex: '#C55A11',
        badgeClass:
            'border-orange-300 bg-orange-50 text-orange-900 dark:border-orange-700 dark:bg-orange-950/75 dark:text-orange-200',
        swatchRingClass: 'ring-1 ring-orange-800/35 dark:ring-white/25',
        iconBoxClass:
            'border border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-800/70 dark:bg-orange-950/75 dark:text-orange-300',
    },
    {
        key: 'UPACARA',
        code: 'UPC',
        label: 'Upacara Bendera',
        subjectsHint: 'Kegiatan Rutin Senin Pagi',
        category: 'activity',
        hex: '#70AD47',
        badgeClass:
            'border-green-300 bg-green-50 text-green-900 dark:border-green-700 dark:bg-green-950/75 dark:text-green-200',
        swatchRingClass: 'ring-1 ring-green-800/35 dark:ring-white/25',
        iconBoxClass:
            'border border-green-200 bg-green-50 text-green-800 dark:border-green-800/70 dark:bg-green-950/75 dark:text-green-300',
    },
];

const DEFAULT_SCHEDULE_THEME: ScheduleColorTheme = {
    key: 'DEFAULT',
    code: 'MPL',
    label: 'Jadwal Umum SMKS Al-Madani',
    subjectsHint: 'Mata Pelajaran Sekolah',
    category: 'default',
    hex: '#2563EB',
    badgeClass:
        'border-blue-300 bg-blue-50 text-blue-900 dark:border-blue-700 dark:bg-blue-950/75 dark:text-blue-200',
    swatchRingClass: 'ring-1 ring-blue-800/30 dark:ring-white/25',
    iconBoxClass:
        'border border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800/70 dark:bg-blue-950/75 dark:text-blue-300',
};

const THEME_BY_KEY = new Map<string, ScheduleColorTheme>(
    [...TEACHER_SCHEDULE_THEMES, ...SPECIAL_ACTIVITY_THEMES].map((theme) => [
        theme.key,
        theme,
    ]),
);

function getTheme(key: string): ScheduleColorTheme {
    return THEME_BY_KEY.get(key) ?? DEFAULT_SCHEDULE_THEME;
}

export type ResolveScheduleThemeInput = {
    teacherName?: string | null;
    subjectName?: string | null;
    courseCode?: string | null;
};

/**
 * Resolve the official SMKS Al-Madani schedule card color theme based on
 * `Jadwal Pelajaran Ganjil 2627 (2).xlsx` (sheet `2627`).
 */
export function resolveScheduleTheme({
    teacherName,
    subjectName,
    courseCode,
}: ResolveScheduleThemeInput): ScheduleColorTheme {
    const teacher = (teacherName ?? '').trim().toLowerCase();
    const subject = (subjectName ?? '').trim().toUpperCase();
    const code = (courseCode ?? '').trim().toUpperCase();

    // 1. Check special activities / elective subjects first so dedicated Excel
    // activity colors (Mapel Pilihan, Mengaji/Serkom, Pembinaan, TKA/UKK, Upacara)
    // always highlight accurately.
    if (
        subject.includes('MAPEL PILIHAN') ||
        subject.includes('KODING') ||
        subject.includes('MULTIMEDIA') ||
        code === 'KODING' ||
        code === 'MULTIMEDIA'
    ) {
        return getTheme('PILIHAN');
    }

    if (
        subject.includes('SERKOM') ||
        subject.includes('MENGAJI') ||
        code === 'SERKOM'
    ) {
        return getTheme('SERKOM');
    }

    if (subject.includes('PEMBINAAN') || subject.includes('WALI KELAS')) {
        return getTheme('PEMBINAAN');
    }

    if (
        subject === 'TKA' ||
        subject === 'UKK' ||
        subject.includes('TKA/') ||
        subject.includes('/UKK') ||
        subject.includes('UJI KOMPETENSI')
    ) {
        return getTheme('TKA');
    }

    if (subject.includes('UPACARA')) {
        return getTheme('UPACARA');
    }

    // 2. Match by teacher name or teacher short code.
    if (teacher !== '' && teacher !== '-') {
        if (teacher.includes('ponco') || teacher === 'pc') {
            return getTheme('PC');
        }
        if (teacher.includes('fiki') || teacher === 'vk') {
            return getTheme('VK');
        }
        if (teacher.includes('taufik') || teacher === 'th') {
            return getTheme('TH');
        }
        if (teacher.includes('bulkaini') || teacher === 'bl') {
            return getTheme('BL');
        }
        if (
            teacher.includes('siti mustiani') ||
            teacher.startsWith('siti') ||
            teacher === 'sm'
        ) {
            return getTheme('SM');
        }
        if (teacher.includes('nova') || teacher === 'np') {
            return getTheme('NP');
        }
        if (teacher.includes('susi') || teacher === 'sl') {
            return getTheme('SL');
        }
        if (teacher.includes('maulidia') || teacher === 'mp') {
            return getTheme('MP');
        }
        if (teacher.includes('mauludin') || teacher === 'md') {
            return getTheme('MD');
        }
        if (
            teacher.includes('shinta') ||
            teacher.includes('sinta') ||
            teacher === 'sy'
        ) {
            return getTheme('SY');
        }
        if (teacher.includes('reynaldi') || teacher === 'rs') {
            return getTheme('RS');
        }
        if (teacher.includes('wery') || teacher === 'ws') {
            return getTheme('WS');
        }
        if (teacher.includes('merliyanti') || teacher === 'my') {
            return getTheme('MY');
        }
        if (
            teacher.includes('hamid') ||
            teacher.includes('hadi') ||
            teacher === 'hd'
        ) {
            return getTheme('HD');
        }
        if (teacher.includes('anggi') || teacher === 'as') {
            return getTheme('AS');
        }
    }

    // 3. Fallback by subject name / course code when teacher is not matched.
    if (subject.includes('INDONESIA') || code === 'BIN') {
        return getTheme('PC');
    }
    if (subject.includes('INGGRIS') || code === 'BIG') {
        return getTheme('VK');
    }
    if (subject.includes('CONVERSATION') || code === 'CONV') {
        return getTheme('HD');
    }
    if (
        subject.includes('PAIBK') ||
        subject.includes('TAFIS') ||
        subject.includes('TAHFIZ') ||
        code === 'PAIBK' ||
        code === 'TAF'
    ) {
        return getTheme('TH');
    }
    if (subject.includes('PJOK') || code === 'PJOK') {
        return getTheme('BL');
    }
    if (
        subject.includes('DDBK') ||
        subject === 'PKL' ||
        code === 'DDBK' ||
        code === 'PKL'
    ) {
        return getTheme('NP');
    }
    if (
        subject.includes('MULOK') ||
        subject.includes('DDPK') ||
        code === 'MULOK' ||
        code === 'DDPK'
    ) {
        return getTheme('SM');
    }
    if (
        subject.includes('SENI RUPA') ||
        subject.includes('SENI TARI') ||
        subject === 'PKK' ||
        code === 'SRP' ||
        code === 'STARI' ||
        code === 'PKK'
    ) {
        return getTheme('SL');
    }
    if (subject.includes('MATEMATIKA') || code === 'MTK') {
        return getTheme('MP');
    }
    if (subject.includes('DESAIN GRAFIS') || code === 'DG') {
        return getTheme('MD');
    }
    if (subject.includes('INFORMATIKA') || code === 'INF') {
        return getTheme('RS');
    }
    if (subject.includes('KONSENTRASI KEAHLIAN') || code === 'KONS') {
        return getTheme('MD');
    }
    if (subject.includes('IPAS') || code === 'IPAS') {
        return getTheme('WS');
    }
    if (
        subject.includes('PKN') ||
        subject.includes('SEJARAH') ||
        code === 'PKN' ||
        code === 'SEJ'
    ) {
        return getTheme('MY');
    }
    if (subject === 'BK' || subject.includes('BIMBINGAN') || code === 'BK') {
        return getTheme('AS');
    }

    return DEFAULT_SCHEDULE_THEME;
}

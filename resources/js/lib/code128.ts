/**
 * ISO/IEC 15417 Code 128 barcode encoder (Subsets B & C).
 * Uses Subset C (high-density digit pairs, thicker bars for easier camera scanning)
 * when the input consists of an even number of digits (>= 4), and Subset B otherwise.
 */
const CODE128_PATTERNS: readonly string[] = [
    '212222',
    '222122',
    '222221',
    '121223',
    '121322',
    '131222',
    '122213',
    '122312',
    '132212',
    '221213',
    '221312',
    '231212',
    '112232',
    '122132',
    '122231',
    '113222',
    '123122',
    '123221',
    '223211',
    '221132',
    '221231',
    '213212',
    '223112',
    '312131',
    '311222',
    '321122',
    '321221',
    '312212',
    '322112',
    '322211',
    '212123',
    '212321',
    '232121',
    '111323',
    '131123',
    '131321',
    '112313',
    '132113',
    '132311',
    '211313',
    '231113',
    '231311',
    '112133',
    '112331',
    '132131',
    '113123',
    '113321',
    '133121',
    '313121',
    '211331',
    '231131',
    '213113',
    '213311',
    '213131',
    '311123',
    '311321',
    '331121',
    '312113',
    '312311',
    '332111',
    '314111',
    '221411',
    '431111',
    '111224',
    '111422',
    '121124',
    '121421',
    '141122',
    '141221',
    '112214',
    '112412',
    '122114',
    '122411',
    '142112',
    '142211',
    '241211',
    '221114',
    '413111',
    '241112',
    '134111',
    '111242',
    '121142',
    '121241',
    '114212',
    '124112',
    '124211',
    '411212',
    '421112',
    '421211',
    '212141',
    '214121',
    '412121',
    '111143',
    '111341',
    '131141',
    '114113',
    '114311',
    '411113',
    '411311',
    '113141',
    '114131',
    '311141',
    '411131',
    '211412', // 103: START A
    '211214', // 104: START B
    '211232', // 105: START C
    '2331112', // 106: STOP
];

export type BarcodeBar = {
    x: number;
    width: number;
};

export type EncodedBarcode = {
    bars: BarcodeBar[];
    totalModules: number;
};

export function encodeCode128(
    rawValue: string,
    quietZoneModules = 12,
): EncodedBarcode {
    const value = rawValue.trim();

    if (value === '') {
        return { bars: [], totalModules: 0 };
    }

    const codes: number[] = [];
    const useSubsetC =
        /^\d+$/.test(value) && value.length >= 4 && value.length % 2 === 0;

    if (useSubsetC) {
        codes.push(105);
        for (let i = 0; i < value.length; i += 2) {
            codes.push(Number(value.slice(i, i + 2)));
        }
    } else {
        codes.push(104);
        for (let i = 0; i < value.length; i += 1) {
            const codePoint = value.charCodeAt(i);
            if (codePoint >= 32 && codePoint <= 126) {
                codes.push(codePoint - 32);
            }
        }
    }

    if (codes.length <= 1) {
        return { bars: [], totalModules: 0 };
    }

    let checksum = codes[0];
    for (let i = 1; i < codes.length; i += 1) {
        checksum += codes[i] * i;
    }
    codes.push(checksum % 103);
    codes.push(106);

    const bars: BarcodeBar[] = [];
    let cursor = quietZoneModules;

    for (const code of codes) {
        const pattern = CODE128_PATTERNS[code];
        for (let i = 0; i < pattern.length; i += 1) {
            const width = Number(pattern[i]);
            if (i % 2 === 0) {
                bars.push({ x: cursor, width });
            }
            cursor += width;
        }
    }

    return {
        bars,
        totalModules: cursor + quietZoneModules,
    };
}

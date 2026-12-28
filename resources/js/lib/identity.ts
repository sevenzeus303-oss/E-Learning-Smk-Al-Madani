/**
 * Normalize a teacher NUPTK or student NIS for display.
 *
 * Returns `null` when the value is empty or when a teacher account holds a
 * short 1-4 digit placeholder/database ID (e.g. "6", "12", "17") rather than
 * a valid NUPTK.
 */
export function getValidIdentityNumber(
    role: string | null | undefined,
    identityNumber: string | null | undefined,
): string | null {
    const trimmed = (identityNumber ?? '').trim();

    if (trimmed === '') {
        return null;
    }

    if (role === 'teacher' && /^\d{1,4}$/.test(trimmed)) {
        return null;
    }

    return trimmed;
}

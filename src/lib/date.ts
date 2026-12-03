const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Formats a calendar date (YYYY-MM-DD) without shifting it across time zones.
 * Timestamps are formatted with the browser locale and time zone.
 */
export function formatEventDate(value: string | null | undefined) {
    if (!value) return null;

    const match = DATE_ONLY.exec(value);
    const date = match
        ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
        : new Date(value);

    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat('es', { dateStyle: 'long' }).format(date);
}

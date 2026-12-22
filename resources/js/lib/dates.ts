const calendar = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });

/** A date without a time, such as 2027-01-23. The same on the server and in every browser. */
export function calendarDate(date: string): string {
    return calendar.format(new Date(date));
}

/** A moment, in the reader's own time zone. Only for pages the server does not render. */
export function localDate(moment: string): string {
    return new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' }).format(new Date(moment));
}

export function localDateTime(moment: string): string {
    return new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' }).format(
        new Date(moment),
    );
}

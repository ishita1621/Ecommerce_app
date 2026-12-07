import { DateTime } from 'luxon'

export function formatDateInUserTimezone(date: string): string {
    // const userTimeZone =
    //     Intl.DateTimeFormat().resolvedOptions().timeZone
    const userTimeZone = 'America/New_York'

    const parsedDate = DateTime.fromISO(date, { setZone: true })

    if (!parsedDate.isValid) {
        return 'Invalid date'
    }

    return parsedDate
        .setZone(userTimeZone)
        .toFormat('LLLL d, yyyy, h:mm a')
}

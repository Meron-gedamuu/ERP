type DateFactor = 'day' | 'week' | 'month' | 'year';

interface RemainingTime {
    factor: DateFactor;
    value: number;
}

/**
 * Compares a target date against a reference date and returns the 
 * remaining time using the highest possible time factor.
 */
function getRemainingTime(
    targetDateStr: string,
    referenceDateStr: string
): RemainingTime {
    const target = new Date(targetDateStr);
    const reference = new Date(referenceDateStr);

    // Calculate the difference in milliseconds
    const diffInMs = target.getTime() - reference.getTime();

    // Convert milliseconds into total days
    // 1 day = 24h * 60m * 60s * 1000ms
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    // 1. Check for Year priority (Multiple of 365 days)
    if (diffInDays > 0 && diffInDays % 365 === 0) {
        return {
            factor: 'year',
            value: diffInDays / 365
        };
    }

    // 2. Check for Month priority (Multiple of 30 days)
    if (diffInDays > 0 && diffInDays % 30 === 0) {
        return {
            factor: 'month',
            value: diffInDays / 30
        };
    }

    // 3. Check for Week priority (Multiple of 7 days)
    if (diffInDays > 0 && diffInDays % 7 === 0) {
        return {
            factor: 'week',
            value: diffInDays / 7
        };
    }

    // 4. Default to Day
    return {
        factor: 'day',
        value: Math.max(0, diffInDays) // Ensure we don't return negative days
    };
}
export default getRemainingTime
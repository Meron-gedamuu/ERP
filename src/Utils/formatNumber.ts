/**
 * Reusable number formatting utility
 * Avoids creating new Intl.NumberFormat instances on every render
 */

const defaultFormatter = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 3,
});

export const formatNumber = (
    value: number,
    options?: Intl.NumberFormatOptions
): string => {
    if (options) {
        return new Intl.NumberFormat('en-US', {
            maximumFractionDigits: 3,
            ...options,
        }).format(value);
    }
    return defaultFormatter.format(value);
};

export const formatCurrency = (value: number): string => {
    return formatNumber(value, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
};

export const formatPercentage = (value: number): string => {
    return `${formatNumber(value, { maximumFractionDigits: 2 })}%`;
};

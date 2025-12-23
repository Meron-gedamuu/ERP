function uniqueBy<T, K>(array: T[], keyFormatter: (item: T) => K): T[] {
    return Array.from(
        new Map(array.map(item => [keyFormatter(item), item])).values()
    );
}
export default uniqueBy
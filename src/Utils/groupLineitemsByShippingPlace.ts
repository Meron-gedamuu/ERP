type ShippedFrom = {
    code: string;
    place: string;
    quantity: number;
    type: string; // "from" | "to"
};

type LineItem = {
    lineItemCode: string;
    articleCode: string;
    articleName: string;
    quantity: number;
    shipped_from?: ShippedFrom[];
    [key: string]: any;
};

type GroupedResult = Record<
    string, // "from:Place", "to:Place", or "Unspecified Shipping Place"
    Array<{ lineItem: LineItem; quantity: number }>
>;

export default function groupLineItemDataByShippingPlace(
    items: LineItem[] = []
): GroupedResult {
    const groups: GroupedResult = {};

    for (const item of items) {
        const shippedFrom = item.shipped_from ?? [];

        // Filter only valid shipped_from entries
        const validPlaces = shippedFrom.filter(
            s => s?.place && s.quantity > 0 && s.type
        );

        // If item has no valid shipping info, group here
        if (validPlaces.length === 0) {
            const key = "Unspecified Shipping Place";

            if (!groups[key]) {
                groups[key] = [];
            }

            groups[key].push({
                lineItem: item,
                quantity: item.quantity,
            });

            continue;
        }

        // Process entries that have a valid shipping place + type
        for (const sf of validPlaces) {
            const shippingType = sf.type.toLowerCase(); // "from" | "to"
            const placeName = sf.place;

            const key = `${shippingType} : ${placeName}`;

            if (!groups[key]) {
                groups[key] = [];
            }

            groups[key].push({
                lineItem: item,
                quantity: sf.quantity,
            });
        }
    }

    return groups;
}

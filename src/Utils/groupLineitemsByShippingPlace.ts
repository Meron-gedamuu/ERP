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
    string, // group key
    {
        name: string;
        code: string | null;
        type: string | null;
        items: Array<{ lineItem: LineItem; quantity: number }>;
    }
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

        let totalAssignedQuantity = 0;

        // Process entries that have a valid shipping place + type
        for (const sf of validPlaces) {
            const shippingType = sf.type.toLowerCase(); // "from" | "to"
            const placeName = sf.place;
            const placeCode = sf.code;

            const key = `${shippingType} : ${placeName}`;

            if (!groups[key]) {
                groups[key] = {
                    name: placeName,
                    code: placeCode,
                    type: shippingType,
                    items: [],
                };
            }

            groups[key].items.push({
                lineItem: item,
                quantity: sf.quantity,
            });

            totalAssignedQuantity += sf.quantity;
        }

        // If there's remaining quantity not assigned to any shipping place
        const remainingQuantity = item.quantity - totalAssignedQuantity;
        if (remainingQuantity > 0) {
            const key = "Unspecified Shipping Place";

            if (!groups[key]) {
                groups[key] = {
                    name: key,
                    code: null,
                    type: null,
                    items: [],
                };
            }

            groups[key].items.push({
                lineItem: item,
                quantity: remainingQuantity,
            });
        }
    }

    return groups;
}

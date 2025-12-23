type InputItem = {
    id: number;
    code: string;
    name: string;
    gsl_type: number;
    unit_price: number | null;
    is_base_item: boolean;
    quantity: number;
    variation_description: string | null;
};

type GroupedResult = {
    id: number;
    description: string;
    items: {
        id: number;
        code: string;
        name: string;
        uom: string;
        quantity: number;
    }[];
};
function groupByVariationDescription(
    data: InputItem[]
): GroupedResult[] {
    const map = new Map<string, GroupedResult>();
    let groupId = 1;

    for (const item of data) {
        const description = item.variation_description ?? "";

        if (!map.has(description)) {
            map.set(description, {
                id: groupId++,
                description,
                items: []
            });
        }

        map.get(description)!.items.push({
            id: item.id,
            code: item.code,
            name: item.name,
            uom: "", // populate if uom exists in source
            quantity: item.quantity
        });
    }

    return Array.from(map.values());
}
export default groupByVariationDescription
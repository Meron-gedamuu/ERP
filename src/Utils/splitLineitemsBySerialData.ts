import { ROW } from "../routes/v/documentPrepareForm";

/**
 * Iterates over line items and splits them if the serialData length matches the Qty.
 * Recalculates Qty, amounts, and taxes for the newly split items.
 */
function splitLineItemsBySerial(lineItems: ROW[]): ROW[] {
    // Array to hold our final processed items
    const processedItems: ROW[] = [];

    for (const item of lineItems) {
        // Check if serialData exists, is an array, and its length exactly matches Qty
        if (item.serialData && Array.isArray(item.serialData) && item.serialData.length === Number(item.Qty)) {

            // unitAmnt is sometimes passed as a string (e.g., "200"), so we cast it to a Number
            const unitAmountValue = Number(item.unitAmnt);
            const calculatedTaxAmount = (item.taxValue / 100) * unitAmountValue;

            // Iterate over the serialData array to create individual line items
            for (const singleSerialItem of item.serialData) {

                // Clone the original item and override the specific properties
                const duplicatedItem: ROW = {
                    ...item,
                    Qty: '1',
                    taxableAmount: unitAmountValue,
                    totalAmount: unitAmountValue,
                    taxAmount: calculatedTaxAmount,
                    serialData: [singleSerialItem] // Array with exactly one serial item
                };

                processedItems.push(duplicatedItem);
            }
        } else {
            // If the condition is not met, push the original item untouched
            processedItems.push(item);
        }
    }

    return processedItems;
}
export default splitLineItemsBySerial
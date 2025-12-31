import axios from '../axios';
import BASE_URL from '../apiConfig';

interface ShipmentData {
    voucherCode: string;
    shipping_info: {
        lineItem: string,
        quantity: number,
        type: string,
        branch: string,
        store?: string,
        id?: number,
    }[]
}

async function createShipmentForLineitems(shippingData: ShipmentData) {
    try {

        const response = await axios.post(
            `${BASE_URL}voucher/shipping`,
            shippingData
        );

        return response.data;
    } catch (error: any) {
        console.log(error);
        throw new Error(error?.response?.data?.message || 'Failed to create shipment');
    }
}

export default createShipmentForLineitems; 
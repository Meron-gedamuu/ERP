import axios from '../axios';
import BASE_URL from '../apiConfig';

async function deleteShipments(id: string) {
    try {

        const response = await axios.delete(
            `${BASE_URL}voucher/shipping?id=${id}`
        );

        return response.data;
    } catch (error: any) {
        console.log(error);
        throw new Error(error?.response?.data?.message || 'Failed to delete shipment');
    }
}

export default deleteShipments; 
import axios from '../axios'
import BASE_URL from '../apiConfig'

interface IProcessReceiptResponse {
    amount: string;
    reference: string;
    success: boolean;
    verified: boolean;
    provider: boolean;
    hasAnomaly: boolean;
    anomaly: any;
    qrUsed: boolean;
    receiptUrl?: string;
}

async function processReceipt(receiptData: FormData) {
    try {
        const response = await axios.post<IProcessReceiptResponse>(`${BASE_URL}payment/extract-reference?full=true`, receiptData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response;
    } catch (error: any) {
        console.log(error);
        throw new Error(error?.response?.data?.message || 'Failed to process receipt');
    }
}

export default processReceipt;

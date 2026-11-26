import axios from '../../axios';
import BASE_URL from '../../apiConfig';

export interface PayVehicleCommissionPayload {
    vehicle: string;
    month?: string;
    startDate?: string;
    endDate?: string;
    branch: string;
    user: string;
}

export interface PayVehicleCommissionResponse {
    status?: boolean | string;
    message?: string;
    createdPayments?: unknown[];
    totalAmountPaid?: number;
    totalDocumentsAffected?: number;
    success?: boolean;
    data?: unknown;
    error?: string;
    [key: string]: unknown;
}

/**
 * Submits payment for vehicle commission.
 * Endpoint: `POST /api/voucher/report/transport/vehicle-commission/pay`
 */
export async function payVehicleCommission(
    payload: PayVehicleCommissionPayload
): Promise<PayVehicleCommissionResponse> {
    const url = `${BASE_URL}voucher/report/transport/vehicle-commission/pay`;
    try {
        const { data } = await axios.post<PayVehicleCommissionResponse>(url, payload, {
            withCredentials: true,
        });

        // Backend may respond with HTTP 200 but status: false or status: "error"
        if (data && (data.status === false || data.status === 'error')) {
            const errorMsg =
                data.message ||
                (typeof data.error === 'string' ? data.error : '') ||
                'Failed to process vehicle commission payment';
            throw new Error(errorMsg);
        }

        return data;
    } catch (error: unknown) {
        console.error('Error paying vehicle commission:', error);

        // Re-throw our explicit error from above
        if (error instanceof Error && !('response' in (error as Record<string, unknown>))) {
            throw error;
        }

        const axiosError = error as {
            response?: {
                data?: {
                    message?: string;
                    error?: string;
                    status?: string | boolean;
                } | string;
            };
            message?: string;
        };

        const resData = axiosError?.response?.data;
        let msg = '';
        if (typeof resData === 'string') {
            msg = resData;
        } else if (resData && typeof resData === 'object') {
            msg = resData.message || resData.error || '';
        }

        if (!msg) {
            msg = axiosError?.message || 'Failed to process vehicle commission payment';
        }

        throw new Error(msg);
    }
}

export default payVehicleCommission;

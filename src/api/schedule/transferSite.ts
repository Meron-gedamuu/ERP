import axios from '../axios';
import BASE_URL from '../apiConfig';

export interface ScheduleTransferItem {
    scheduleCode: string;
    quantity: number;
}

export interface TransferSitePayload {
    schedules: ScheduleTransferItem[];
    newSite: string;
    newMachineId?: number;
    reason: string;
    user: string;
}

async function transferSite(inputData: TransferSitePayload) {
    const url = `${BASE_URL}schedule/transfer-site`;
    try {
        const { data } = await axios.post(url, inputData);
        return data;
    } catch (error: any) {
        throw new Error(
            error?.response?.data?.message ||
            error?.message ||
            'Failed to transfer schedule site'
        );
    }
}

export default transferSite;

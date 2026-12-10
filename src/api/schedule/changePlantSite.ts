import axios from '../axios';
import BASE_URL from '../apiConfig';

export interface ChangePlantSitePayload {
    xsBillPk: string;
    newSite: string;
    quantity: number;
    reason: string;
    user: string;
}

async function changePlantSite(inputData: ChangePlantSitePayload) {
    const url = `${BASE_URL}schedule/plant/site`;
    try {
        const { data } = await axios.put(url, inputData);
        return data;
    } catch (error: any) {
        throw new Error(
            error?.response?.data?.message ||
            error?.message ||
            'Failed to change plant schedule site'
        );
    }
}

export default changePlantSite;

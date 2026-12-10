import axios from '../axios';
import BASE_URL from '../apiConfig';

export interface SetDefaultFormulationPayload {
    code: string;
    isDefault: boolean;
}

async function setDefaultFormulation(inputData: SetDefaultFormulationPayload) {
    const url = `${BASE_URL}article/formulationDef/default`;
    try {
        const { data } = await axios.put(url, inputData);
        return data;
    } catch (error: any) {
        throw new Error(
            error?.response?.data?.message ||
            error?.message ||
            'Failed to update default formulation'
        );
    }
}

export default setDefaultFormulation;

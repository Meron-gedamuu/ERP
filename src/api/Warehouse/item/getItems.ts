import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function getItems({ branch, type }: { branch?: string; type?: number } = {}) {
    try {
        const queryParts: string[] = [`gslType=${type || 1}`];
        if (branch && branch !== 'undefined' && branch !== 'null' && String(branch).trim() !== '') {
            queryParts.push(`branch=${encodeURIComponent(String(branch).trim())}`);
        }
        const { data } = await axios.get(
            `${BASE_URL}article/?${queryParts.join('&')}`
        );
        return data;
    } catch (error: any) {
        console.log(error);
        throw new Error(error?.response?.data?.message || error?.message);
    }
}
export default getItems
import axios from '../axios'
import BASE_URL from '../apiConfig'
interface ICorrectionPayloadData {
    startDate: string;
    endDate: string;

}
async function correctConsumptionAnomalies(payload: ICorrectionPayloadData) {
    try {
        const { data } = await axios.post(
            `${BASE_URL}schedule/voucher120/recreate`,
            payload,
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default correctConsumptionAnomalies
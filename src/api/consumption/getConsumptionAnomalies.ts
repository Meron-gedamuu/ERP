import axios from '../axios'
import BASE_URL from '../apiConfig'
interface IArgs {
    startDate: string;
    endDate: string;

}
async function getConsumptionAnomalies(args: IArgs) {
    const { startDate, endDate } = args
    try {
        const { data } = await axios.get(
            `${BASE_URL}schedule/voucher120/anomaly/?startDate=${startDate}&endDate=${endDate}`
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default getConsumptionAnomalies
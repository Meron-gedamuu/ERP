import axios from '../axios'
import BASE_URL from '../apiConfig'
interface IArgs {
    startDate: string,
    endDate: string,
}
async function getUsersSalesSummary(args: IArgs) {
    const { startDate, endDate } = args
    try {
        const { data } = await axios.get(
            `${BASE_URL}voucher/dashboard/person/report?voucherDefinition=106,108&startDate=${startDate}&endDate=${endDate}`
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default getUsersSalesSummary
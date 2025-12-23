import axios from '../axios'
import BASE_URL from '../apiConfig'
interface IArgs {
    startDate: string,
    endDate: string,
    branch: string,
}
async function fetchSalesVsZReportData(args: IArgs) {
    const { startDate, endDate, branch } = args
    try {
        const { data } = await axios.get(
            `${BASE_URL}voucher/dashboard/salesVsZ?voucherDefSales=106,108&voucherDefZ=114&startDate=${startDate}&endDate=${endDate}&branch=${branch}`
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default fetchSalesVsZReportData
import axios from '../../axios'
import BASE_URL from '../../apiConfig'
interface priceOverrideFilters {
    consignee?: string;
    voucherCode?: string;
    startDate?: string;
    endDate?: string;
    userCode?: string;
    isUnitAdjustment?: boolean;
}
async function getPriceOverrideReport(filters: priceOverrideFilters) {
    const { consignee, voucherCode, startDate, endDate, userCode, isUnitAdjustment = false } = filters
    const params = []
    if (consignee) {
        params.length > 0 ? params.push(`&consignee=${consignee}`) : params.push(`&consignee=${consignee}`)
    }
    if (voucherCode) {
        params.length > 0 ? params.push(`&voucherCode=${voucherCode}`) : params.push(`&voucherCode=${voucherCode}`)
    }
    if (userCode) {
        params.length > 0 ? params.push(`&userCode=${userCode}`) : params.push(`&userCode=${userCode}`)
    }
    // if (isUnitAdjustment) {
    //     params.length > 0 ? params.push(`&isUnitAdjustment=${isUnitAdjustment}`) : params.push(`?isUnitAdjustment=${isUnitAdjustment}`)
    // }
    if (startDate && !endDate) {
        params.length > 0 ? params.push(`&startDate=${startDate}&endDate=${startDate}`) : params.push(`&startDate=${startDate}&endDate=${startDate}`)
    }
    if (startDate && endDate) {
        params.length > 0 ? params.push(`&startDate=${startDate}&endDate=${endDate}`) : params.push(`&startDate=${startDate}&endDate=${endDate}`)
    }
    try {
        const { data } = await axios.get(
            `${BASE_URL}voucher/report/discount?isUnitAdjustment=false${params.join('')}`
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default getPriceOverrideReport
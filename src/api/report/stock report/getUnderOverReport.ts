import axios from '../../axios'
import BASE_URL from '../../apiConfig'
interface IQueryData {
    van?: string;
    consignee?: string;
    startDate?: string;
    endDate?: string;
}
async function getUnderOverReport(queryData: IQueryData = {}) {
    const { van, consignee, startDate, endDate } = queryData || {}
    let url = `${BASE_URL}voucher/report/over-under`
    const queryParams: string[] = []
    if (van && van.trim() && van.trim().toLowerCase() !== 'all') {
        queryParams.push(`van=${encodeURIComponent(van.trim())}`)
    }
    if (consignee && consignee.trim() && consignee.trim().toLowerCase() !== 'all') {
        queryParams.push(`consignee=${encodeURIComponent(consignee.trim())}`)
    }
    if (startDate && startDate.trim()) {
        queryParams.push(`startDate=${encodeURIComponent(startDate.trim())}`)
    }
    if (endDate && endDate.trim()) {
        queryParams.push(`endDate=${encodeURIComponent(endDate.trim())}`)
    }
    if (queryParams.length > 0) {
        url = `${url}?${queryParams.join('&')}`
    }

    try {
        const { data } = await axios.get(url)
        return data
    } catch (error: unknown) {
        console.log(error)
        const errObj = error as { response?: { data?: { message?: string } }; message?: string }
        throw new Error(errObj?.response?.data?.message || errObj?.message || 'Error fetching report')
    }
}
export default getUnderOverReport

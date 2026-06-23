import axios from '../../axios'
import BASE_URL from '../../apiConfig'
interface plantActivityFilters {
    startDate?: string;
    endDate?: string;
}
async function getPlantActivityReport(filters: plantActivityFilters) {
    const { startDate, endDate } = filters
    const params = []
    if (startDate && !endDate) {
        params.length > 0 ? params.push(`&startDate=${startDate}&endDate=${startDate}`) : params.push(`&startDate=${startDate}&endDate=${startDate}`)
    }
    if (startDate && endDate) {
        params.length > 0 ? params.push(`&startDate=${startDate}&endDate=${endDate}`) : params.push(`&startDate=${startDate}&endDate=${endDate}`)
    }
    try {
        const { data } = await axios.get(
            `${BASE_URL}schedule/bashistory?${params.join('')}`
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default getPlantActivityReport
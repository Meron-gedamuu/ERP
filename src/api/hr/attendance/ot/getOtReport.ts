import axios from '../../../axios'
import BASE_URL from '../../../apiConfig'
interface otFilters {
    personCode?: string;
    department: string;
    startDate?: string;
    endDate?: string;
}
async function getOtReport(filters: otFilters) {
    const { personCode, department, startDate, endDate } = filters
    const params = []
    if (personCode) {
        params.length > 0 ? params.push(`&personCode=${personCode}`) : params.push(`?personCode=${personCode}`)
    }
    if (department) {
        params.length > 0 ? params.push(`&department=${department}`) : params.push(`?department=${department}`)
    }
    if (startDate && !endDate) {
        params.length > 0 ? params.push(`&startDate=${startDate}&endDate=${startDate}`) : params.push(`?startDate=${startDate}&endDate=${startDate}`)
    }
    if (startDate && endDate) {
        params.length > 0 ? params.push(`&startDate=${startDate}&endDate=${endDate}`) : params.push(`?startDate=${startDate}&endDate=${endDate}`)
    }
    try {
        const { data } = await axios.get(
            `${BASE_URL}hr/attendance/ot_summery${params.join('')}`
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default getOtReport
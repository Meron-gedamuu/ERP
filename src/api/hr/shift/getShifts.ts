import axios from '../../axios'
import BASE_URL from '../../apiConfig'
interface ShiftFilters {
    reference: string,
    startDate?: string,
    endDate?: string
}
async function getShifts(filters: ShiftFilters) {
    const { reference, startDate, endDate } = filters
    let url = `${BASE_URL}organization/shift?reference=${reference}`
    if (startDate && endDate) url += `&startDate=${startDate}&endDate=${endDate}`
    try {
        const { data } = await axios.get(url)
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default getShifts
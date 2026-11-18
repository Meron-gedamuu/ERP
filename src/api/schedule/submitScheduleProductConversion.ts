import axios from '../axios'
import BASE_URL from '../apiConfig'
interface ScheduleConversionData {
    scheduleCode?: string,
    targetArticle: string,
    sourceQty: string,
    customer?: string,
    site?: string,
    sourceArticle: string,
}
async function updateSchedule(inputData: ScheduleConversionData) {
    const url = `${BASE_URL}schedule/conversion/calculate`
    try {
        const { data } = await axios.post(
            url,
            inputData,
        )
        return data
    } catch (error: any) {
        throw new Error(error?.response.data.message)
    }
}
export default updateSchedule
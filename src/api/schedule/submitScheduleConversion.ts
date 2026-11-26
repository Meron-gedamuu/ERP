import axios from '../axios'
import BASE_URL from '../apiConfig'
interface ScheduleConversionData {
    sources: {
        scheduleCode: string,
        sourceQty: number,
    }[]
    targetArticle: string,

}
async function submitScheduleConversion(inputData: ScheduleConversionData) {
    const url = `${BASE_URL}schedule/conversion/substitute`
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
export default submitScheduleConversion
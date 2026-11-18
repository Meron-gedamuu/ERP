import axios from '../axios'
import BASE_URL from '../apiConfig'
interface Filters {
    sourceArticle?: string,
    site?: string,
    customer?: string,
    scheduleCode?: number,
    targetArticle: string,
}
async function getScheduleProductConversion(input: Filters) {
    const { sourceArticle, site, customer, scheduleCode, targetArticle } = input
    let url = `${BASE_URL}schedule/conversion/calculate?targetArticle=${targetArticle}`
    if (site) {
        url = `${url}&site=${site}`
    }
    if (sourceArticle) {
        url = `${url}&sourceArticle=${sourceArticle}`
    }
    if (customer) {
        url = `${url}&customer=${customer}`
    }
    if (scheduleCode) {
        url = `${url}&scheduleCode=${scheduleCode}`
    }

    try {
        const { data } = await axios.get(
            url
        )
        return data
    } catch (error: any) {
        throw new Error(error?.response.data.message)
    }
}
export default getScheduleProductConversion
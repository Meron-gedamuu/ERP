import axios from '../axios'
import BASE_URL from '../apiConfig'

interface Filters {
    sourceArticle?: string,
    site?: string,
    customer?: string,
    scheduleCode?: number | string,
    scheduleCodes?: string | string[],
    targetArticle: string,
    sourceQty?: number | string,
    targetQty?: number | string,
}

async function getScheduleProductConversion(input: Filters) {
    const { sourceArticle, site, customer, scheduleCode, scheduleCodes, targetArticle, sourceQty, targetQty } = input
    const params = new URLSearchParams()
    if (targetArticle !== undefined && targetArticle !== null && targetArticle !== '') {
        params.append('targetArticle', String(targetArticle))
    }
    if (sourceArticle !== undefined && sourceArticle !== null && sourceArticle !== '') {
        params.append('sourceArticle', String(sourceArticle))
    }
    if (site !== undefined && site !== null && site !== '') {
        params.append('site', String(site))
    }
    if (customer !== undefined && customer !== null && customer !== '') {
        params.append('customer', String(customer))
    }
    if (scheduleCode !== undefined && scheduleCode !== null && scheduleCode !== '') {
        params.append('scheduleCode', String(scheduleCode))
    }
    if (scheduleCodes !== undefined && scheduleCodes !== null && scheduleCodes !== '') {
        const val = Array.isArray(scheduleCodes) ? scheduleCodes.join(',') : String(scheduleCodes)
        params.append('scheduleCodes', val)
    }
    if (sourceQty !== undefined && sourceQty !== null && sourceQty !== '') {
        params.append('sourceQty', String(sourceQty))
    }
    if (targetQty !== undefined && targetQty !== null && targetQty !== '') {
        params.append('targetQty', String(targetQty))
    }

    const url = `${BASE_URL}schedule/conversion/calculate?${params.toString()}`

    try {
        const { data } = await axios.get(
            url
        )
        return data
    } catch (error: any) {
        throw new Error(error?.response?.data?.message || error?.message)
    }
}

export default getScheduleProductConversion

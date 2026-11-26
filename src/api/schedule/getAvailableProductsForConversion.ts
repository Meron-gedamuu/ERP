import axios from '../axios'
import BASE_URL from '../apiConfig'

interface Filters {
    customer?: string,
    sourceArticle?: string,
    site?: string,
    scheduleCode?: number | string,
    scheduleCodes?: string | string[],
}

async function getAvailableProductsConversion(input: Filters) {
    const { customer, sourceArticle, site, scheduleCode, scheduleCodes } = input
    const queryParts: string[] = []

    if (customer !== undefined && customer !== null && customer !== '') {
        queryParts.push(`customer=${encodeURIComponent(customer)}`)
    }
    if (sourceArticle !== undefined && sourceArticle !== null && sourceArticle !== '') {
        queryParts.push(`sourceArticle=${encodeURIComponent(sourceArticle)}`)
    }
    if (site !== undefined && site !== null && site !== '') {
        queryParts.push(`site=${encodeURIComponent(site)}`)
    }
    if (scheduleCode !== undefined && scheduleCode !== null && scheduleCode !== '') {
        queryParts.push(`scheduleCode=${encodeURIComponent(scheduleCode)}`)
    }
    if (scheduleCodes !== undefined && scheduleCodes !== null && scheduleCodes !== '') {
        const val = Array.isArray(scheduleCodes) ? scheduleCodes.join(',') : String(scheduleCodes)
        queryParts.push(`scheduleCodes=${encodeURIComponent(val)}`)
    }

    const queryString = queryParts.length > 0 ? `?${queryParts.join('&')}` : ''
    const url = `${BASE_URL}schedule/conversion/available${queryString}`

    try {
        const { data } = await axios.get(
            url
        )
        return data
    } catch (error: any) {
        throw new Error(error?.response?.data?.message || error?.message)
    }
}

export default getAvailableProductsConversion

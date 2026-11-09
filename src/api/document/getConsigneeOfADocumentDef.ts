import axios from '../axios'
import BASE_URL from '../apiConfig'

async function getConsigneeOfDocumentDef(
    documentDefnCode: number,
    branch?: string,
    params?: Record<string, any>
) {
    let url = `${BASE_URL}voucher/headerReferenceConsignee?voucherDefinition=${documentDefnCode}`
    if (branch) {
        url = `${url}&branch=${branch}`
    }
    if (params) {
        Object.entries(params).forEach(([key, val]) => {
            if (val !== undefined && val !== null && val !== '') {
                url += `&${encodeURIComponent(key)}=${encodeURIComponent(String(val))}`
            }
        })
    }
    try {
        const { data } = await axios.get(
            url
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response?.data?.message || error?.message || 'Failed to fetch consignees')
    }
}

export default getConsigneeOfDocumentDef

import axios from '../../axios'
import BASE_URL from '../../apiConfig'
interface Input {
    itemCodes?: string,
    category?: string,
    store?: string,
    documentDef: string,
    consignee?: string,
    branch?: string,
}
async function getItemDetailForDocument(args: Input) {
    const { itemCodes, store: sourceStore, documentDef, category, consignee, branch } = args
    let url = `${BASE_URL}voucher/article/detail?voucherDefinition=${documentDef}`
    if (itemCodes) {
        url = `${url}&article=${encodeURIComponent(itemCodes)}`
    }
    if (category) {
        url = `${url}&category=${encodeURIComponent(category)}`
    }
    if (sourceStore) {
        url = `${url}&store=${encodeURIComponent(sourceStore)}`
    }
    if (consignee) {
        url = `${url}&consignee=${encodeURIComponent(consignee)}`
    }
    if (branch) {
        url = `${url}&branch=${encodeURIComponent(branch)}`
    }
    try {
        const { data } = await axios.get(
            url
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default getItemDetailForDocument
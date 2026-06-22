import axios from '../../axios'
import BASE_URL from '../../apiConfig'
interface queryData {
    relationalStates?: string;
    voucherDefinition: string;
    branch?: string;
    referingDocumentDefs?: string,
    startDate?: string,
    endDate?: string,
    consignee?: string,
    voucherCode?: string,
}
async function getReferenceReport(query: queryData) {
    const { relationalStates, voucherDefinition, branch, referingDocumentDefs, startDate, endDate, consignee, voucherCode } = query
    let url = `${BASE_URL}voucher/report/referrenceInfo?voucherDefinition=${voucherDefinition}`
    if (voucherCode) {
        url = `${url}&voucherCode=${voucherCode}`
    }
    if (relationalStates) {
        url = `${url}&relationalStates=${relationalStates}`
    }
    if (referingDocumentDefs) {
        url = `${url}&referringVoucherDefn=${referingDocumentDefs}`
    }
    if (startDate && endDate) {
        url = `${url}&startDate=${startDate}&endDate=${endDate}`
    }
    if (branch) url = `${url}&branch=${branch}`
    if (consignee) {
        url = `${url}&consignee=${consignee}`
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
export default getReferenceReport
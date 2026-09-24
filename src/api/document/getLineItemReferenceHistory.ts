import axios from '../axios'
import BASE_URL from '../apiConfig'
async function getLineItemReferenceHistory(selectedDocument: string, referringDocumentDefn: string, edit?: boolean, branch?: string) {
    const userCode = localStorage.getItem('code')
    let url = `${BASE_URL}voucher/linItemReferrenceSummary/?selectedVoucher=${encodeURIComponent(selectedDocument)}&referringVoucherDefn=${encodeURIComponent(referringDocumentDefn || "")}&user=${userCode}`
    if (edit) {
        url = `${url}&edit=${edit}`
    }
    if (branch) {
        url = `${url}&branch=${branch}`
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
export default getLineItemReferenceHistory
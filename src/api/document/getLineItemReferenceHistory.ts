import axios from 'axios'
import BASE_URL from '../apiConfig'
async function getLineItemReferenceHistory(selectedDocument:string,referringDocumentDefn:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher/linItemReferrenceSummary/?selectedVoucher=${selectedDocument}&referringVoucherDefn=${referringDocumentDefn}`
    )
    return data
} catch (error:any) {
    throw new Error(error?.response.data.message)
}
}
export default getLineItemReferenceHistory
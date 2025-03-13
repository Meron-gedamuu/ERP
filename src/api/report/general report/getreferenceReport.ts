import axios from 'axios'
import BASE_URL from '../../apiConfig'
interface queryData {
    relationalStates:string;
    voucherDefinition:string;
    branch?:string;
    referingDocumentDefs?:string,
    startDate?:string,
    endDate?:string,
}
async function getReferenceReport(query:queryData){
const {relationalStates,voucherDefinition,branch,referingDocumentDefs,startDate,endDate} = query
let url = `${BASE_URL}voucher/report/referrenceInfo?relationalStates=${relationalStates}&voucherDefinition=${voucherDefinition}`
if(referingDocumentDefs){
    url = `${url}&referringVoucherDefn=${referingDocumentDefs}`
}
if(startDate && endDate){
    url = `${url}&startDate=${startDate}&endDate=${endDate}`
}
if(branch) url = `${url}&branch=${branch}`
try {
    const {data} = await axios.get(
        url
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getReferenceReport
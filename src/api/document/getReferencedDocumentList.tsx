import axios from 'axios'
import BASE_URL from '../apiConfig'
type QueryTypes =  {
    relationalStates?:string;
    voucherDefinition:string;
    consignee?:string;
    issueDate?:string;
}
async function getReferencedDocumentList(queryData:QueryTypes){
const {relationalStates,voucherDefinition,consignee,issueDate} = queryData
let url = `${BASE_URL}voucher/headerReferenceView?voucherDefinition=${voucherDefinition}`
if(consignee){
    url=`${url}&consignee=${consignee}`
}
if(issueDate){
    url=`${url}&issueDate=${issueDate}`
}
if(relationalStates){
    url=`${url}&relationalStates=${relationalStates}`
}
try {
    const {data} = await axios.get(
        url
    )
    return data
} catch (error:any) {
    throw new Error(error?.response.data.message)
}
}
export default getReferencedDocumentList
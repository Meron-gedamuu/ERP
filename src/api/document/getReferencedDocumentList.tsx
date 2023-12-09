import axios from 'axios'
import BASE_URL from '../apiConfig'
type QueryTypes =  {
    relationalStates?:string;
    voucherDefinition:string;
    startDate?:string;
    endDate?:string;
    consignee?:string;
}
async function getReferencedDocumentList(queryData:QueryTypes){
const {relationalStates,voucherDefinition,consignee,startDate,endDate} = queryData
let url = `${BASE_URL}voucher/headerReferenceView?voucherDefinition=${voucherDefinition}&startDate=${startDate||''}&endDate=${endDate||''}`
if(consignee){
    url=`${url}&consignee=${consignee}`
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
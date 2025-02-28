import axios from 'axios'
import BASE_URL from '../../apiConfig'
interface queryData {
    relationalStates:string;
    voucherDefinition:string;
    branch?:string;
}
async function getReferenceReport(query:queryData){
const {relationalStates,voucherDefinition,branch} = query
let url = `${BASE_URL}voucher/report/referrenceInfo?relationalStates=${relationalStates}&voucherDefinition=${voucherDefinition}&referringVoucherDefn=336,122`
// if(orderCode) {
//     url = `${url}&code=${orderCode||''}`
// }
// if(startDate&&!endDate) url = `${url}&startDate=${startDate}&endDate=${startDate}`
// if(startDate&&endDate) url= `${url}&endDate=${endDate}&startDate=${startDate}`
// if(typeof isVoid === 'number') {
//     url = `${url}&isVoid=${isVoid}`
// }
// if(customer) {
// url = `${url}&consignee=${customer}`
// }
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
import axios from '../axios'
import BASE_URL from '../apiConfig'
type QueryTypes =  {
    referringVoucherDefn:number;
    relationalStates?:string;
    voucherDefinition:string;
    startDate?:string;
    endDate?:string;
    consignee?:string;
    user?:string;
    code?:string;
    branch?:string;
    edit?:boolean
    voucherCode?:string
}
async function getNonlineitemReferences(queryData:QueryTypes){
const {relationalStates,voucherDefinition,consignee,startDate,endDate,user,code,branch,referringVoucherDefn,edit,voucherCode} = queryData
let url = `${BASE_URL}voucher/nonlineitem/headerReferenceView?voucherDefinition=${voucherDefinition}&referringVoucherDefn=${referringVoucherDefn}`
if(startDate&&!endDate) url = `${url}&startDate=${startDate}&endDate=${startDate}`
if(startDate&&endDate) url= `${url}&startDate=${startDate}&endDate=${endDate}`
if(consignee){
    url=`${url}&consignee=${consignee}`
}
if(user){
    url=`${url}&user=${user}`
}   
if(Number(referringVoucherDefn) === 141){
url=`${url}&type=LKUP000000508`
}
if(relationalStates){
    url=`${url}&relationalStates=${relationalStates}`
}
if(code){
    url=`${url}&codes=${code}`
}
if(branch){
    url=`${url}&branch=${branch}`
}
if(edit){
    url=`${url}&edit=${edit}`
}
if(voucherCode) {
    url=`${url}&voucherCode=${voucherCode}`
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
export default getNonlineitemReferences
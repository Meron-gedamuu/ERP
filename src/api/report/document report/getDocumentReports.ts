import axios from 'axios'
import BASE_URL from '../../apiConfig'
interface queryDataType {
path:string,
voucherDefinition:string;
startDateTime?:string;
endDateTime?:string;
user?:string;
item?:string;
consignee?:string;
voidState?:string;
}
async function getDocumentReports(queryData:queryDataType){
const {voucherDefinition,path,startDateTime,endDateTime,user,item,consignee,voidState} = queryData
let url = `${BASE_URL}voucher/report/${path}/?voucherDefinition=${voucherDefinition}`
if(startDateTime&&endDateTime) url = `${url}&startDateTime=${startDateTime}&endDateTime=${endDateTime}`
if(startDateTime&&!endDateTime) url = `${url}&startDateTime=${startDateTime}&endDateTime=${startDateTime}`
if(user) url = `${url}&userCode=${user}`
if(item) url = `${url}&articleCode=${item}`
// if(consignee) url = `${url}&consigneeCode=${consignee}`
// if(voidState) url = `${url}&voidSate=${voidState}`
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
export default getDocumentReports
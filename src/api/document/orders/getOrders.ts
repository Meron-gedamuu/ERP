import axios from '../../axios'
import BASE_URL from '../../apiConfig'
interface queryDataType {
    code?:string,
    issuedDate?:string,
    consignee?:string,
    issueDateEnd?:string
    user?:string
    ObjectStateDescription?:string,
    phoneNumber?:string,
    branch?:string
}
async function getOrders(queryData:queryDataType){
const {
code,
issuedDate,
issueDateEnd,
user,
ObjectStateDescription,
consignee,
branch
} = queryData
let url = `${BASE_URL}voucher/orderlightvoucher?voucherDefnition=102`
if(code) url = `${url}&code=${code}`
if(issuedDate&&!issueDateEnd) url = `${url}&issuedDate=${issuedDate}&issueDateEnd=${issuedDate}`
if(issueDateEnd&&issuedDate) url= `${url}&issueDateEnd=${issueDateEnd}&issuedDate=${issuedDate}`
if(user) url = `${url}&user=${user}`
if(ObjectStateDescription) url = `${url}&ObjectStateDescription=${ObjectStateDescription}`
if(consignee) url = `${url}&consignee=${consignee}`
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
export default getOrders
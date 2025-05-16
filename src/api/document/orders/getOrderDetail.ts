import axios from '../../axios'
import BASE_URL from '../../apiConfig'
interface queryData {
 voucherDefinition?:string
 orderCode?:string,
 startDate?:string,
 endDate?:string,
 isVoid?:number,
 customer?:string,
 branch?:string,

}
async function getOrderDetail(query:queryData){
const {orderCode,startDate,endDate,isVoid,customer,branch,voucherDefinition='102'} = query
let url = `${BASE_URL}voucher/orderlineiteminfo?voucherDefinition=${voucherDefinition}`
if(orderCode) {
    url = `${url}&code=${orderCode||''}`
}
if(startDate&&!endDate) url = `${url}&startDate=${startDate}&endDate=${startDate}`
if(startDate&&endDate) url= `${url}&endDate=${endDate}&startDate=${startDate}`
if(typeof isVoid === 'number') {
    url = `${url}&isVoid=${isVoid}`
}
if(customer) {
url = `${url}&consignee=${customer}`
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
export default getOrderDetail
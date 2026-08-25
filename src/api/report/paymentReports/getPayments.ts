import axios from '../../axios'
import BASE_URL from '../../apiConfig'
interface PaymentQuery {
    startDate?: string,
    endDate?: string,
    consignee?: string,
    branch?: string,
    referenced?:string,
}
async function getPayments(query: PaymentQuery) {
const {startDate,endDate,consignee,branch,referenced} = query
let url = `${BASE_URL}voucher/report/articleInVoucher`
if(startDate&&!endDate) url = `${url}&startDate=${startDate}&endDate=${startDate}`
if(startDate&&endDate) url= `${url}&endDate=${endDate}&startDate=${startDate}`
if(consignee) url = `${url}&consignee=${consignee}`
if(branch) url = `${url}&branch=${branch}`
if(referenced) url = `${url}&referenced=${referenced}`
try {
    const {data} = await axios.get(
        url 
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.error)
}
}
export default getPayments
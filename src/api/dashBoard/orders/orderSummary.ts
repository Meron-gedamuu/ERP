import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function getOrderSummary(startDate?:string,endDate?:string,branch?:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher/dashboard/ordersummery?startDate=${startDate}&branch=${branch}&endDate=${endDate}&voucherDefinition=102`)
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getOrderSummary
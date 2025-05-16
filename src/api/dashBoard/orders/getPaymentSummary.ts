import axios from '../../axios'
import BASE_URL from '../../apiConfig'

async function getPaymentSummary(startDate?:string,endDate?:string,branch?:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher/dashboard/payment/summery?voucherDefinition=102,108,106&startDate=${startDate}&branch=${branch}&endDate=${endDate}`)
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getPaymentSummary
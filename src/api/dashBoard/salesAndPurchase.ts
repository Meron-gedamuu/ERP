import axios from 'axios'
import BASE_URL from '../apiConfig'
async function salesAndPurchase(documentDef?:string,type?:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher/dashboard/salesReportByType?voucherDefinition=${documentDef}&report_type=${type}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default salesAndPurchase
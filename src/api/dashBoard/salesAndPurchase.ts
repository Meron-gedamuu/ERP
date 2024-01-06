import axios from 'axios'
import BASE_URL from '../apiConfig'
async function salesAndPurchase(store:string,branch:string,documentDef?:string,type?:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher/dashboard/salesReportByType?voucherDefinition=${documentDef}&report_type=${type}&store=${store}&branch=${branch}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default salesAndPurchase
import axios from '../axios'
import BASE_URL from '../apiConfig'
interface IArgs {
    store:string,
    branch:string,
    transactionType:string,
    documentDef?:string,
    type?:string
}
async function salesAndPurchase(args:IArgs){
    const {store,branch,transactionType,documentDef,type} = args
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher/dashboard/salesReportByType?voucherDefinition=${documentDef}&report_type=${type}&store=${store}&branch=${branch}&type=${transactionType}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default salesAndPurchase
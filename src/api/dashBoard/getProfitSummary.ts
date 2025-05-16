import axios from '../axios'
import BASE_URL from '../apiConfig'
async function getProfitSummary(startDate?:string,endDate?:string,store?:string,branch?:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher/dashboard/inventory/profit?startDate=${startDate||''}&endDate=${endDate||''}&store=${store||''}&branch=${branch||''}&voucherDef=108,106`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getProfitSummary
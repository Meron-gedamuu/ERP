import axios from 'axios'
import BASE_URL from '../apiConfig'
async function inventorySummary(store:string,branch:string,startDate?:string,endDate?:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher/dashboard/inventorysummery?startDate=${startDate||''}&endDate=${endDate||''}&store=${store||''}&branch=${branch||''}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default inventorySummary
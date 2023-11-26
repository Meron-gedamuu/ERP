import axios from 'axios'
import BASE_URL from '../apiConfig'
async function inventorySummary(startDate?:string,endDate?:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher/dashboard/inventorysummery?startDate=${startDate||''}&endDate=${endDate||''}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default inventorySummary
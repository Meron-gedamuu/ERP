import axios from '../axios'
import BASE_URL from '../apiConfig'
async function getTotalInventoryInfo(startDate?:string,endDate?:string,store?:string,branch?:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher/dashboard/inventory/worth?startDate=${startDate||''}&endDate=${endDate||''}&store=${store||''}&branch=${branch||''}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getTotalInventoryInfo
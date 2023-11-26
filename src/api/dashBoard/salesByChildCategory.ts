import axios from 'axios'
import BASE_URL from '../apiConfig'
async function salesByChildCategory(store:string,branch:string,startDate?:string,endDate?:string,documentDef?:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}article/dashboard/articleSummarizedByChildCategory?voucherDefinition=${documentDef}&startDate=${startDate}&endDate=${endDate}&store=${store||''}&branch=${branch||''}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default salesByChildCategory